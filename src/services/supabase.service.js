const TABLE_NAME = 'league_data';
const RECORD_ID = 'main_data';
let sharedClient = null;
let authSubscription = null;
let leagueDataWriteQueue = Promise.resolve();

const isPlaceholderKey = (key) => !key || key.includes('...');

function getSdk() {
    if (!window.supabase?.createClient) {
        throw new Error('El SDK de Supabase no está disponible.');
    }
    return window.supabase;
}

export function createSupabaseClient(config) {
    if (isPlaceholderKey(config?.publishableKey)) {
        return { placeholder: true, url: config.url, auth: null };
    }

    if (!sharedClient) {
        sharedClient = getSdk().createClient(config.url, config.publishableKey, {
            auth: {
                persistSession: false,
                autoRefreshToken: false,
                detectSessionInUrl: false
            }
        });
    }
    return sharedClient;
}

export function getAuth(client) {
    if (!client || client.placeholder) {
        return null;
    }

    return client.auth;
}

export async function signInWithPassword(auth, email, password) {
    if (!auth) throw new Error('Configura primero SUPABASE_PUBLISHABLE_KEY.');
    const { data, error } = await auth.signInWithPassword({ email, password });
    if (error) throw error;
    return { user: data.user };
}

export async function signOut(auth) {
    if (!auth) return;
    const { error } = await auth.signOut();
    if (error) throw error;
}

export function onAuthStateChanged(auth, callback) {
    if (!auth) {
        callback(null);
        return () => {};
    }

    const { data } = auth.onAuthStateChange((_event, session) => {
        callback(session?.user || null);
    });
    authSubscription = data?.subscription || null;
    return () => authSubscription?.unsubscribe();
}

export async function readLeagueData(client = sharedClient) {
    if (!client) throw new Error('Supabase no está configurado.');
    const { data, error } = await client
        .from(TABLE_NAME)
        .select('data')
        .eq('id', RECORD_ID)
        .single();
    if (error?.code === 'PGRST116') return null;
    if (error) throw error;
    return data.data;
}

const MISSING = Symbol('missing');

function cloneValue(value) {
    if (Array.isArray(value)) return value.map(cloneValue);
    if (value && typeof value === 'object') {
        return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, cloneValue(item)]));
    }
    return value;
}

function valuesEqual(left, right) {
    if (left === right) return true;
    if (left === MISSING || right === MISSING) return false;
    if (Array.isArray(left) || Array.isArray(right)) {
        return Array.isArray(left)
            && Array.isArray(right)
            && left.length === right.length
            && left.every((item, index) => valuesEqual(item, right[index]));
    }
    if (isPlainObject(left) || isPlainObject(right)) {
        if (!isPlainObject(left) || !isPlainObject(right)) return false;
        const leftKeys = Object.keys(left);
        const rightKeys = Object.keys(right);
        return leftKeys.length === rightKeys.length
            && leftKeys.every(key =>
                Object.prototype.hasOwnProperty.call(right, key)
                && valuesEqual(left[key], right[key])
            );
    }
    return false;
}

function isPlainObject(value) {
    return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function getIdentifiedItems(items) {
    const identified = new Map();
    for (const item of items) {
        if (!item || typeof item.id !== 'string' || !item.id || identified.has(item.id)) return null;
        identified.set(item.id, item);
    }
    return identified;
}

function mergeIdentifiedArrays(base, local, server) {
    const baseItems = getIdentifiedItems(base);
    const localItems = getIdentifiedItems(local);
    const serverItems = getIdentifiedItems(server);
    if (!baseItems || !localItems || !serverItems) {
        if (base.length === local.length && base.length === server.length) {
            return base.map((item, index) =>
                mergeLocalChangesCore(item, local[index], server[index])
            );
        }
        return cloneValue(local);
    }

    const mergedItems = new Map();
    const ids = new Set([...serverItems.keys(), ...localItems.keys(), ...baseItems.keys()]);
    for (const id of ids) {
        const merged = mergeLocalChangesCore(
            baseItems.has(id) ? baseItems.get(id) : MISSING,
            localItems.get(id),
            serverItems.has(id) ? serverItems.get(id) : MISSING
        );
        if (merged !== MISSING) mergedItems.set(id, merged);
    }

    const orderedIds = [...serverItems.keys(), ...localItems.keys()];
    const seen = new Set();
    return orderedIds
        .filter(id => {
            if (seen.has(id) || !mergedItems.has(id)) return false;
            seen.add(id);
            return true;
        })
        .map(id => mergedItems.get(id));
}

function mergeLocalChangesCore(base, local, server) {
    if (valuesEqual(base, local)) return server === MISSING ? MISSING : cloneValue(server);
    if (local === MISSING) return MISSING;
    if (server === MISSING) return cloneValue(local);

    if (Array.isArray(base) && Array.isArray(local) && Array.isArray(server)) {
        return mergeIdentifiedArrays(base, local, server);
    }

    if (isPlainObject(local) && (base === MISSING || isPlainObject(base)) && isPlainObject(server)) {
        const merged = cloneValue(server);
        const keys = new Set([
            ...Object.keys(base === MISSING ? {} : base),
            ...Object.keys(local)
        ]);
        for (const key of keys) {
            const baseValue = base !== MISSING && Object.prototype.hasOwnProperty.call(base, key)
                ? base[key]
                : MISSING;
            const localValue = Object.prototype.hasOwnProperty.call(local, key) ? local[key] : MISSING;
            if (valuesEqual(baseValue, localValue)) continue;

            const serverValue = Object.prototype.hasOwnProperty.call(server, key) ? server[key] : MISSING;
            const mergedValue = mergeLocalChangesCore(baseValue, localValue, serverValue);
            if (mergedValue === MISSING) delete merged[key];
            else merged[key] = mergedValue;
        }
        return merged;
    }

    return cloneValue(local);
}

function mergeLocalChanges(base, local, server, editedBracketFinals = [], editedFinalSource = local) {
    const merged = mergeLocalChangesCore(base, local, server);
    applyEditedBracketFinalFields(merged, editedFinalSource, editedBracketFinals);
    return merged;
}

function applyEditedBracketFinalFields(merged, editedFinalSource, editedBracketFinals = []) {
    if (!Array.isArray(editedBracketFinals)) return merged;

    editedBracketFinals.forEach(({ leagueId, editionId, fields }) => {
        if (!leagueId || !editionId || !Array.isArray(fields)) return;

        const localLeague = editedFinalSource?.leagues?.find(league => league?.id === leagueId);
        const mergedLeague = merged?.leagues?.find(league => league?.id === leagueId);
        const localEdition = localLeague?.bracketEditions?.find(edition => edition?.id === editionId);
        const mergedEdition = mergedLeague?.bracketEditions?.find(edition => edition?.id === editionId);
        const localFinal = localEdition?.data?.final;
        if (!localFinal || typeof localFinal !== 'object') return;

        if (mergedEdition?.data && (!mergedEdition.data.final || typeof mergedEdition.data.final !== 'object')) {
            mergedEdition.data.final = { id: 'final' };
        }
        const mergedFinal = mergedEdition?.data?.final;
        if (!mergedFinal || typeof mergedFinal !== 'object') return;

        const applyFields = target => {
            fields.forEach(field => {
                if (Object.prototype.hasOwnProperty.call(localFinal, field)) {
                    target[field] = cloneValue(localFinal[field]);
                } else {
                    delete target[field];
                }
            });
        };
        applyFields(mergedFinal);
        if (localLeague.activeBracketId === editionId) {
            if (!mergedLeague.bracket || typeof mergedLeague.bracket !== 'object') {
                mergedLeague.bracket = {};
            }
            if (!mergedLeague.bracket.final || typeof mergedLeague.bracket.final !== 'object') {
                mergedLeague.bracket.final = { id: 'final' };
            }
            applyFields(mergedLeague.bracket.final);
        }
    });
}

function syncLegacyBracketsToActiveEditions(state) {
    (state?.leagues || []).forEach(league => {
        const activeEdition = league?.bracketEditions?.find(
            edition => edition?.id === league.activeBracketId
        );
        if (activeEdition?.data && typeof activeEdition.data === 'object') {
            league.bracket = cloneValue(activeEdition.data);
        }
    });
    return state;
}

function mergeRemoteState(server, local) {
    if (Array.isArray(server) && Array.isArray(local)) {
        const serverItems = getIdentifiedItems(server);
        const localItems = getIdentifiedItems(local);
        if (serverItems && localItems) {
            const merged = new Map(serverItems);
            for (const [id, item] of localItems) {
                merged.set(id, serverItems.has(id)
                    ? mergeRemoteState(serverItems.get(id), item)
                    : cloneValue(item));
            }
            return [...serverItems.keys(), ...[...localItems.keys()].filter(id => !serverItems.has(id))]
                .map(id => merged.get(id));
        }

        return cloneValue(server);
    }

    if (isPlainObject(server) && isPlainObject(local)) {
        const merged = cloneValue(server);
        for (const [key, value] of Object.entries(local)) {
            merged[key] = Object.prototype.hasOwnProperty.call(server, key)
                ? mergeRemoteState(server[key], value)
                : cloneValue(value);
        }
        return merged;
    }

    return cloneValue(server);
}

export function mergeLeagueDataStates(base, local, server, editedBracketFinals = [], editedFinalSource = local) {
    return syncLegacyBracketsToActiveEditions(
        mergeLocalChanges(base, local, server, editedBracketFinals, editedFinalSource)
    );
}

export function saveLeagueData(client, state, baseState = null, options = {}) {
    if (!client) throw new Error('Supabase no está configurado.');
    if (!state) throw new Error('No hay datos para guardar.');

    const writeOperation = async () => {
        // Read the latest row immediately before merging and writing so unrelated
        // concurrent changes are retained in the upserted document.
        const currentState = await readLeagueData(client);
        const mergedState = currentState
            ? (baseState
                ? mergeLocalChanges(baseState, state, currentState, options.editedBracketFinals)
                : mergeRemoteState(currentState, state))
            : cloneValue(state);
        if (currentState && !baseState) {
            applyEditedBracketFinalFields(mergedState, state, options.editedBracketFinals);
        }
        syncLegacyBracketsToActiveEditions(mergedState);

        if (currentState && valuesEqual(currentState, mergedState)) {
            return currentState;
        }

        const { error } = await client
            .from(TABLE_NAME)
            .upsert({
                id: RECORD_ID,
                version: mergedState.version || 2,
                data: mergedState,
                updated_at: new Date().toISOString()
            });
        if (error) throw error;
        return mergedState;
    };

    const queuedWrite = leagueDataWriteQueue.then(writeOperation, writeOperation);
    leagueDataWriteQueue = queuedWrite.then(() => undefined, () => undefined);
    return queuedWrite;
}

export function subscribeLeagueData(client, onData, onError) {
    if (!client) {
        onError?.(new Error('Supabase no está configurado.'));
        return () => {};
    }

    const channel = client
        .channel('league_data_changes')
        .on('postgres_changes', {
            event: '*',
            schema: 'public',
            table: TABLE_NAME,
            filter: 'id=eq.main_data'
        }, (payload) => {
            if (payload.new?.data) onData(payload.new.data);
        })
        .subscribe((status, error) => {
            if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
                onError?.(error || new Error(`Supabase Realtime status: ${status}`));
            }
        });

    return () => client.removeChannel(channel);
}

export function getStorage(client) {
    return client?.placeholder ? null : client?.storage || null;
}

export function storageRef(_storage, path) {
    return { bucket: 'liga-media', path };
}

export async function uploadBytes(ref, file, options = {}) {
    const { error } = await sharedClient.storage
        .from(ref.bucket)
        .upload(ref.path, file, {
            cacheControl: '3600',
            upsert: true,
            contentType: options.contentType
        });
    if (error) throw error;
    return { ref };
}

export function getDownloadURL(ref) {
    const { data } = sharedClient.storage.from(ref.bucket).getPublicUrl(ref.path);
    return Promise.resolve(data.publicUrl);
}

export async function deleteObject(ref) {
    const { error } = await sharedClient.storage.from(ref.bucket).remove([ref.path]);
    if (error) throw error;
}

export async function migrateLocalDataToSupabase(payload) {
    if (!sharedClient) throw new Error('Supabase no está configurado.');
    await saveLeagueData(sharedClient, payload);
}
