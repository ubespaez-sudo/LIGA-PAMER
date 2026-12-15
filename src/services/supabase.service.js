const TABLE_NAME = 'league_data';
const RECORD_ID = 'main_data';
let sharedClient = null;
let authSubscription = null;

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

export async function saveLeagueData(client, state) {
    if (!client) throw new Error('Supabase no está configurado.');
    if (!state) throw new Error('No hay datos para guardar.');

    const { error } = await client
        .from(TABLE_NAME)
        .upsert({
            id: RECORD_ID,
            version: state.version || 2,
            data: state,
            updated_at: new Date().toISOString()
        });
    if (error) throw error;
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
