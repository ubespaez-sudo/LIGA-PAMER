import { createSupabaseClient, getAuth, signInWithPassword, signOut, onAuthStateChanged, readLeagueData, saveLeagueData, subscribeLeagueData, getStorage, storageRef, uploadBytes, getDownloadURL, deleteObject, mergeLeagueDataStates, migrateLocalDataToSupabase as migrateSupabasePayload } from "../services/supabase.service.js";
        import { SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY } from "../config/supabase.config.js";
        const supabaseConfig = { url: SUPABASE_URL, publishableKey: SUPABASE_PUBLISHABLE_KEY };
        function isAuthenticatedUser(userId) {
            return Boolean(userId);
        }

        // La clave legacy se conserva SOLO para recuperación; la app en nube no la sobrescribe.
        const STORAGE_KEY = 'ligaData9';
        const CLOUD_CACHE_KEY = 'ligaData9_CLOUD_CACHE';
        const PRE_RESTORE_BACKUP_KEY = 'ligaData9_PRE_RESTORE_BACKUP';
        const DATA_VERSION = 2;

        // Snapshot recuperado desde el LevelDB del navegador.
        // Resumen: 9 equipos, 153 jugadores, 49 partidos con marcador,
        // 18 perfiles/premios y 1 trofeo(s) de equipo.
        const RECOVERED_DATA = {"activeLeagueId":"liga-1790466695862-6nujod","leagues":[{"activeBracketId":"elim-1790466695863-m823c1","bracketEditions":[{"id":"elim-1790466695863-m823c1","name":"Champions League","createdAt":"2026-09-26T23:51:35.863Z","background":"https://i.redd.it/b10brark3g031.png","data":{"final":{"next":null,"hScore":"5","lineupHome":[{"offsetX":-25,"pos":"POR","offsetY":0,"assists":"","rating":"6.0","subOut":"","id":"p_1789775018408","reds":"","goals":"","minute":"","yellows":""},{"rating":"7.1","subOut":"","yellows":"","pos":"LI","id":"p_1789775066982","reds":"","minute":"","offsetY":-3,"goals":"","assists":"","offsetX":0},{"reds":"","offsetX":-59,"offsetY":-12,"assists":"","pos":"DEF","goals":"","subOut":"","id":"p_1789775048962","rating":"6.7","minute":"","yellows":""},{"assists":"","minute":"","pos":"DEF","offsetY":1,"rating":"7.3","goals":"","subOut":"","offsetX":-64,"yellows":"","id":"p_1789775039411","reds":""},{"offsetX":-16,"reds":"","offsetY":11,"assists":"","id":"p_1789775059509","goals":"","subOut":"","pos":"LD","rating":"6.6","minute":"","yellows":""},{"pos":"MI","offsetX":13,"goals":"","assists":"","offsetY":5,"minute":"","yellows":"","rating":"6.4","reds":"","subOut":"","id":"p_1789775087509"},{"goals":"","yellows":"","minute":"","id":"p_1789777113524","pos":"MCD","rating":"7.0","reds":"","subOut":"","assists":"","offsetY":23,"offsetX":-84},{"id":"p_1789775078995","offsetX":63,"assists":"","offsetY":-7,"goals":"1","minute":"","reds":"","yellows":"","subOut":"","rating":"7.8","pos":"MCO"},{"id":"p_1789775073065","goals":"","offsetX":-82,"assists":"","reds":"","offsetY":-20,"pos":"MCD","minute":"","yellows":"","rating":"7.5","subOut":""},{"reds":"","subOut":"","yellows":"","rating":"8.4","minute":"","offsetY":-14,"pos":"MD","goals":"","assists":"2","offsetX":18,"id":"p_1789777103078"},{"pos":"DC","id":"p_1789775096290","yellows":"","reds":"","offsetX":26,"goals":"1","rating":"8.9","subOut":"","offsetY":2,"minute":"","assists":"1"},{"offsetX":0,"id":"p_1789777120874","offsetY":0,"assists":"","subOut":"Son Heung-min","rating":"10","reds":"","minute":"45","yellows":"","pos":"0","goals":"3"},{"goals":"","pos":"0","assists":"","offsetY":0,"minute":"","reds":"","offsetX":0,"rating":"","subOut":"","yellows":"","id":""},{"pos":"0","offsetX":0,"offsetY":0,"assists":"","rating":"","subOut":"","goals":"","reds":"","minute":"","yellows":"","id":""},{"yellows":"","pos":"0","subOut":"","rating":"","offsetX":0,"reds":"","minute":"","offsetY":0,"assists":"","goals":"","id":""},{"reds":"","goals":"","id":"","yellows":"","minute":"","offsetX":0,"assists":"","offsetY":0,"subOut":"","pos":"0","rating":""},{"pos":"0","yellows":"","minute":"","goals":"","rating":"","subOut":"","assists":"","offsetY":0,"reds":"","offsetX":0,"id":""}],"away":"t5","formationHome":"4-2-3-1","lineupAway":[{"assists":"","minute":"","offsetY":1,"subOut":"","rating":"4.0","goals":"","offsetX":19,"yellows":"","reds":"","pos":"POR","id":"p_1789774845324"},{"reds":"","goals":"","yellows":"","pos":"LD","offsetX":11,"minute":"","assists":"","id":"p_1789774872895","offsetY":6,"subOut":"","rating":"5.2"},{"reds":"","goals":"","yellows":"","id":"p_1789774864561","minute":"","offsetX":79,"pos":"DEF","assists":"","subOut":"","offsetY":4,"rating":"6.1"},{"id":"p_1789774855109","yellows":"","pos":"DEF","rating":"5.9","subOut":"","offsetX":77,"offsetY":1,"minute":"","goals":"","reds":"","assists":""},{"id":"p_1789774879200","pos":"LI","yellows":"","rating":"6.0","subOut":"","offsetX":9,"minute":"","offsetY":5,"goals":"","assists":"","reds":""},{"pos":"MC","offsetX":36,"offsetY":71,"reds":"","assists":"","goals":"","rating":"6.1","subOut":"","yellows":"","minute":"","id":"p_1789774897178"},{"id":"p_1789774903802","yellows":"","subOut":"","rating":"6.6","offsetX":-32,"reds":"","minute":"","offsetY":1,"pos":"MCO","assists":"","goals":""},{"goals":"","pos":"MC","reds":"","yellows":"","offsetX":37,"minute":"","assists":"1","id":"p_1789776991799","offsetY":-55,"rating":"7.0","subOut":""},{"minute":"","yellows":"","subOut":"","rating":"7.8","goals":"1","assists":"","reds":"","pos":"ED","offsetY":-28,"id":"p_1789774890194","offsetX":-3},{"reds":"","goals":"","offsetX":-11,"assists":"","offsetY":1,"pos":"DC","minute":"","id":"p_1789774920173","yellows":"","subOut":"","rating":"6.7"},{"id":"p_1789774926829","pos":"EI","yellows":"","reds":"","offsetX":0,"goals":"","rating":"6.1","subOut":"","offsetY":28,"assists":"","minute":""},{"rating":"","pos":"0","subOut":"","yellows":"","reds":"","minute":"","goals":"","offsetY":0,"id":"","assists":"","offsetX":0},{"pos":"0","yellows":"","rating":"","subOut":"","offsetX":0,"id":"","goals":"","reds":"","offsetY":0,"minute":"","assists":""},{"rating":"","yellows":"","subOut":"","pos":"0","id":"","minute":"","reds":"","offsetY":0,"goals":"","assists":"","offsetX":0},{"yellows":"","minute":"","subOut":"","rating":"","goals":"","reds":"","assists":"","id":"","pos":"0","offsetY":0,"offsetX":0},{"id":"","yellows":"","goals":"","minute":"","reds":"","offsetX":0,"assists":"","subOut":"","rating":"","offsetY":0,"pos":"0"},{"assists":"","minute":"","pos":"0","offsetY":0,"goals":"","rating":"","subOut":"","offsetX":0,"yellows":"","id":"","reds":""}],"mvp":"p_1789777120874","id":"final","home":"t6","formationAway":"4-3-3","aScore":"1"},"qf3":{"mvpIda":"p_1789774920173","hScoreIda":"4","home":"t5","aScore":"2","next":"sf2","hScore":"13","aScoreVuelta":"2","formationHome":"4-3-3","nextPos":"home","hScoreVuelta":"9","mvpVuelta":"p_1789774920173","formationAway":"4-2-3-1","lineupAway":[{"assists":"","goals":"","offsetY":6,"id":"p_1789774078106","minute":"","pos":"POR","offsetX":25,"reds":"","rating":"4.7","subOut":"","yellows":""},{"rating":"6.7","subOut":"","offsetY":278,"assists":"","pos":"LD","offsetX":43,"minute":"","id":"p_1789774105748","yellows":"","goals":"","reds":""},{"id":"p_1789774095752","offsetX":65,"offsetY":-3,"assists":"","pos":"DEF","rating":"6.6","subOut":"","goals":"","minute":"","reds":"","yellows":""},{"subOut":"","offsetY":6,"rating":"7.3","assists":"","minute":"","offsetX":68,"reds":"","yellows":"","pos":"DEF","id":"p_1789774085024","goals":""},{"subOut":"","rating":"7.0","yellows":"","minute":"","pos":"LI","offsetY":-264,"reds":"","assists":"","offsetX":30,"goals":"","id":"p_1789775962891"},{"goals":"","yellows":"","minute":"","pos":"MD","id":"p_1789774113394","rating":"6.2","reds":"","subOut":"","assists":"","offsetY":2,"offsetX":24},{"assists":"","pos":"MI","minute":"","offsetY":219,"rating":"5.9","goals":"","subOut":"","offsetX":35,"yellows":"","id":"p_1789774164647","reds":""},{"offsetY":58,"reds":"","subOut":"","assists":"","rating":"6.6","offsetX":61,"minute":"","goals":"","id":"p_1789774120097","pos":"MC","yellows":""},{"id":"p_1789774132131","reds":"","goals":"","yellows":"","offsetX":59,"minute":"","assists":"","subOut":"","offsetY":-111,"rating":"6.8","pos":"MC"},{"rating":"6.4","subOut":"","yellows":"1","pos":"MCO","minute":"","id":"p_1789774126201","offsetY":-152,"assists":"1","offsetX":-34,"goals":"","reds":""},{"assists":"","id":"p_1789774140350","minute":"","offsetY":0,"rating":"6.5","goals":"2","subOut":"","offsetX":0,"pos":"DC","yellows":"","reds":""},{"offsetX":0,"reds":"","offsetY":0,"assists":"1","pos":"0","goals":"","subOut":"Álvaro García","rating":"6.8","id":"p_1789774172060","minute":"50","yellows":""},{"assists":"","pos":"0","id":"","goals":"","minute":"","rating":"","yellows":"","subOut":"","reds":""},{"id":"","yellows":"","goals":"","pos":"0","minute":"","rating":"","assists":"","subOut":"","reds":""},{"assists":"","id":"","minute":"","rating":"","goals":"","subOut":"","pos":"0","yellows":"","reds":""},{"subOut":"","rating":"","reds":"","assists":"","minute":"","id":"","goals":"","yellows":"","pos":"0"},{"rating":"","id":"","yellows":"","subOut":"","pos":"0","reds":"","minute":"","goals":"","assists":""}],"id":"qf3","away":"t3","aScoreIda":"0","lineupHome":[{"goals":"","offsetX":-28,"pos":"POR","reds":"","assists":"","offsetY":6,"id":"p_1789774845324","minute":"","yellows":"","rating":"5.8","subOut":""},{"yellows":"","minute":"","subOut":"","rating":"6.9","goals":"","assists":"","reds":"","pos":"LD","id":"p_1789774879200","offsetY":0,"offsetX":0},{"offsetX":-64,"id":"p_1789774864561","reds":"","offsetY":2,"assists":"","subOut":"","rating":"7.4","goals":"","minute":"","pos":"DEF","yellows":""},{"offsetX":-60,"assists":"","pos":"DEF","goals":"","id":"p_1789774855109","offsetY":10,"minute":"","rating":"6.7","yellows":"","subOut":"","reds":""},{"yellows":"","subOut":"","reds":"","pos":"LI","rating":"7.4","minute":"","id":"p_1789774872895","goals":"","assists":""},{"reds":"","goals":"","id":"p_1789774897178","yellows":"","offsetX":-20,"minute":"","pos":"MC","assists":"1","subOut":"","offsetY":42,"rating":"7.1"},{"assists":"3","minute":"","offsetY":7,"id":"p_1789774903802","subOut":"","rating":"7.7","offsetX":61,"goals":"","yellows":"","reds":"","pos":"MCO"},{"subOut":"","rating":"6.8","yellows":"","minute":"","reds":"","offsetY":-47,"id":"p_1789776991799","assists":"1","pos":"MC","offsetX":-13,"goals":""},{"offsetX":1,"pos":"ED","offsetY":238,"assists":"","id":"p_1789774890194","rating":"6.6","subOut":"","goals":"","minute":"","yellows":"","reds":""},{"pos":"DC","yellows":"","goals":"13","minute":"","id":"p_1789774920173","offsetX":22,"reds":"","assists":"","rating":"10","subOut":"","offsetY":1},{"reds":"","yellows":"","offsetX":9,"pos":"EI","goals":"","subOut":"","rating":"7.1","id":"p_1789774926829","offsetY":-224,"minute":"","assists":"3"},{"yellows":"","goals":"","minute":"","pos":"0","reds":"","assists":"","subOut":"","id":"","rating":""},{"rating":"","pos":"0","subOut":"","assists":"","reds":"","minute":"32","goals":"","id":"","yellows":""},{"id":"","yellows":"","subOut":"","rating":"","reds":"","minute":"","pos":"0","assists":"","goals":""},{"id":"","pos":"0","reds":"","assists":"","goals":"","rating":"","subOut":"","yellows":"","minute":""},{"subOut":"","rating":"","assists":"","minute":"","pos":"0","reds":"","yellows":"","goals":"","id":""},{"pos":"0","reds":"","yellows":"","goals":"","id":"","rating":"","subOut":"","minute":"","assists":""}]},"qf2":{"aScore":"0","lineupAway":[{"subOut":"","id":"p_1789775231868","rating":"4.5","offsetY":13,"assists":"","minute":"","offsetX":18,"reds":"","yellows":"","goals":"","pos":"POR"},{"reds":"1","subOut":"","rating":"6.1","yellows":"","minute":"","pos":"DEF","offsetY":31,"goals":"","assists":"","offsetX":21,"id":"p_1789775247612"},{"goals":"","offsetX":67,"pos":"DEF","reds":"","assists":"","offsetY":8,"id":"p_1789775238164","minute":"","yellows":"1","rating":"6.9","subOut":""},{"id":"p_1789775261127","yellows":"1","pos":"DEF","rating":"6.5","subOut":"","offsetX":21,"minute":"","goals":"","offsetY":-9,"reds":"","assists":""},{"id":"p_1789775272926","yellows":"","goals":"","minute":"","offsetX":41,"reds":"","subOut":"","assists":"","rating":"6.7","pos":"MCD","offsetY":105},{"goals":"","offsetX":35,"pos":"MCD","reds":"","assists":"","offsetY":128,"id":"p_1789775282335","minute":"","yellows":"","rating":"6.6","subOut":""},{"offsetX":-12,"pos":"MD","offsetY":-138,"id":"p_1789775254757","assists":"","rating":"6.0","subOut":"","minute":"","goals":"","yellows":"","reds":""},{"yellows":"","minute":"","subOut":"","rating":"5.8","goals":"","id":"p_1789775296339","reds":"","assists":"","offsetY":-72,"pos":"MCO","offsetX":-53},{"goals":"","pos":"MI","yellows":"","reds":"","id":"p_1789775306911","offsetX":-17,"minute":"","assists":"","rating":"6.0","offsetY":-8,"subOut":""},{"offsetX":0,"assists":"","id":"p_1789775267243","offsetY":0,"goals":"","minute":"","reds":"","subOut":"","yellows":"1","pos":"DC","rating":"6.3"},{"pos":"DC","rating":"6.0","yellows":"","subOut":"","reds":"","minute":"","offsetY":0,"goals":"","assists":"","offsetX":0,"id":"p_1789775288010"},{"id":"p_1789777253989","yellows":"","subOut":"A. Nusa","rating":"6.5","offsetX":0,"reds":"","minute":"56","offsetY":0,"assists":"","pos":"0","goals":""},{"goals":"","pos":"0","offsetX":0,"reds":"","assists":"","offsetY":0,"id":"p_1789777260015","minute":"56","yellows":"","rating":"5.1","subOut":"D. Berardi"},{"yellows":"","minute":"","subOut":"","id":"","rating":"","goals":"","assists":"","reds":"","pos":"0"},{"goals":"","pos":"0","id":"","yellows":"","reds":"","minute":"","assists":"","rating":"","subOut":""},{"reds":"","goals":"","yellows":"","pos":"0","minute":"","assists":"","subOut":"","id":"","rating":""},{"goals":"","assists":"","pos":"0","minute":"","reds":"","rating":"","subOut":"","yellows":"","id":""}],"lineupHome":[{"offsetX":-29,"assists":"","goals":"","offsetY":5,"pos":"POR","minute":"","reds":"","subOut":"","yellows":"","rating":"6.4","id":"p_1789758556104"},{"subOut":"","offsetY":-24,"rating":"6.3","assists":"","minute":"","offsetX":-31,"reds":"","pos":"LI","yellows":"","id":"p_1789758567289","goals":""},{"subOut":"","rating":"7.2","yellows":"","minute":"","reds":"","offsetY":-13,"pos":"DEF","assists":"","id":"p_1789775839120","offsetX":-72,"goals":""},{"reds":"","yellows":"","offsetX":-75,"pos":"DEF","goals":"","subOut":"","rating":"7.1","offsetY":9,"minute":"","assists":"","id":"p_1789758579203"},{"yellows":"","pos":"LD","minute":"","rating":"6.9","goals":"","subOut":"","assists":"","offsetY":24,"id":"p_1789758637752","reds":"","offsetX":-28},{"subOut":"","rating":"6.9","yellows":"","minute":"","reds":"","offsetY":142,"assists":"","id":"p_1789758676351","pos":"MCD","offsetX":-99,"goals":""},{"offsetX":-17,"pos":"MC","reds":"","offsetY":-2,"assists":"2","goals":"2","rating":"8.9","subOut":"","id":"p_1789758655992","minute":"","yellows":"1"},{"yellows":"","id":"p_1789775845294","minute":"","subOut":"","rating":"8.0","goals":"1","assists":"1","reds":"","offsetY":46,"pos":"MC","offsetX":-19},{"pos":"MI","reds":"","yellows":"","goals":"","offsetX":29,"rating":"7.6","subOut":"","offsetY":-231,"id":"p_1789758646366","assists":"","minute":""},{"offsetX":29,"offsetY":-6,"assists":"2","id":"p_1789758622148","subOut":"","rating":"8.3","reds":"","minute":"","pos":"MD","yellows":"","goals":""},{"assists":"2","minute":"","offsetY":-2,"reds":"","id":"p_1789758716065","goals":"6","offsetX":-10,"subOut":"","rating":"9.9","yellows":"","pos":"DC"},{"rating":"8.4","pos":"0","subOut":"Alexander-Arnold","offsetY":0,"assists":"1","offsetX":0,"minute":"45","yellows":"","goals":"","reds":"","id":"p_1789758699219"},{"id":"p_1789775859390","assists":"","goals":"","offsetY":0,"minute":"45","reds":"","offsetX":0,"rating":"6.5","subOut":"Grimaldo","pos":"0","yellows":""},{"reds":"","yellows":"","id":"p_1789758690682","offsetX":0,"subOut":"Burkardt","rating":"5.8","goals":"","pos":"0","offsetY":0,"minute":"45","assists":""},{"goals":"","assists":"","pos":"0","minute":"","reds":"","rating":"","subOut":"","yellows":"","id":""},{"subOut":"","rating":"","assists":"","minute":"","reds":"","pos":"0","id":"","yellows":"","goals":""},{"reds":"","id":"","assists":"","subOut":"","goals":"","rating":"","pos":"0","minute":"","yellows":""}],"next":"sf1","mvpIda":"p_1789758716065","aScoreIda":"0","mvpVuelta":"p_1789758716065","formationHome":"4-5-1","aScoreVuelta":"0","hScore":"9","id":"qf2","home":"t2","formationAway":"3-5-2","nextPos":"away","hScoreVuelta":"4","away":"t7","hScoreIda":"5"},"qf4":{"aScoreIda":"0","formationAway":"4-3-3","away":"t1","lineupHome":[{"goals":"","pos":"POR","assists":"","offsetY":0,"minute":"","reds":"","rating":"5.8","offsetX":0,"subOut":"","yellows":"","id":"p_1789775412094"},{"pos":"LD","yellows":"","rating":"6.9","subOut":"","offsetX":-23,"goals":"","offsetY":267,"id":"p_1789775438389","reds":"","minute":"","assists":""},{"assists":"","minute":"","offsetY":82,"subOut":"","rating":"6.4","goals":"","offsetX":-30,"yellows":"","reds":"","pos":"DEF","id":"p_1789775428209"},{"pos":"DEF","goals":"","yellows":"1","minute":"","reds":"","rating":"7.0","subOut":"","assists":"","offsetY":-91,"offsetX":-30,"id":"p_1789775420557"},{"rating":"6.9","pos":"LI","subOut":"","yellows":"","minute":"","offsetY":-273,"assists":"","goals":"","reds":"","id":"p_1789775447231","offsetX":-21},{"offsetX":-32,"pos":"MC","offsetY":174,"id":"p_1789777342145","reds":"","assists":"","goals":"1","rating":"7.3","subOut":"","yellows":"","minute":""},{"goals":"","pos":"MC","reds":"","yellows":"","offsetX":-34,"id":"p_1789775453826","minute":"","assists":"","offsetY":-56,"rating":"7.2","subOut":""},{"yellows":"","minute":"","rating":"7.1","pos":"MCO","goals":"","subOut":"","id":"p_1789775462666","assists":"","offsetY":-100,"offsetX":35,"reds":""},{"goals":"1","assists":"","offsetY":245,"pos":"ED","minute":"","reds":"","offsetX":-4,"rating":"6.7","subOut":"","yellows":"","id":"p_1789775470223"},{"reds":"","yellows":"","pos":"DC","offsetX":8,"subOut":"","goals":"1","rating":"7.6","offsetY":2,"id":"p_1789775480517","minute":"","assists":"1"},{"pos":"EI","offsetX":-1,"offsetY":-234,"assists":"1","rating":"8.0","subOut":"","goals":"","reds":"","minute":"","yellows":"","id":"p_1789775487303"},{"pos":"0","reds":"","assists":"","goals":"","id":"","rating":"","subOut":"","minute":"","yellows":""},{"pos":"0","reds":"","id":"","yellows":"","goals":"","rating":"","subOut":"","minute":"","assists":""},{"id":"","assists":"","subOut":"","rating":"","reds":"","pos":"0","minute":"","yellows":"","goals":""},{"id":"","pos":"0","assists":"","rating":"","subOut":"","minute":"","goals":"","reds":"","yellows":""},{"pos":"0","goals":"","assists":"","minute":"","reds":"","rating":"","subOut":"","yellows":"","id":""},{"assists":"","reds":"","minute":"","goals":"","subOut":"","rating":"","pos":"0","yellows":"","id":""}],"lineupAway":[{"goals":"","yellows":"","minute":"","pos":"POR","reds":"","rating":"6.9","subOut":"","id":"p_1789773699848","assists":"","offsetY":-1,"offsetX":9},{"id":"p_1789773765743","subOut":"","rating":"6.4","yellows":"","minute":"","offsetY":-2,"assists":"","reds":"","offsetX":19,"pos":"LD","goals":""},{"pos":"DEF","yellows":"","rating":"7.2","subOut":"","offsetX":39,"goals":"","offsetY":91,"reds":"","minute":"","assists":"","id":"p_1789773733507"},{"offsetX":41,"id":"p_1789773724813","assists":"","goals":"","pos":"DEF","offsetY":-84,"minute":"","rating":"7.1","yellows":"","subOut":"","reds":""},{"pos":"LI","offsetX":17,"assists":"","goals":"","offsetY":19,"id":"p_1789773755947","minute":"","rating":"6.9","yellows":"","reds":"","subOut":""},{"offsetY":170,"rating":"6.5","assists":"","subOut":"","offsetX":43,"pos":"MC","id":"p_1789773779792","minute":"","reds":"","goals":"","yellows":""},{"pos":"MC","yellows":"","rating":"7.0","offsetX":50,"subOut":"","id":"p_1789773786885","goals":"","reds":"","minute":"","offsetY":-51,"assists":""},{"assists":"","offsetY":-106,"reds":"","minute":"","goals":"1","id":"p_1789773772738","subOut":"","offsetX":-23,"rating":"6.9","yellows":"","pos":"MCO"},{"reds":"","subOut":"","rating":"6.2","yellows":"","minute":"","pos":"ED","offsetY":-27,"goals":"","assists":"","offsetX":0,"id":"p_1789773741881"},{"rating":"6.3","offsetY":-3,"subOut":"","assists":"1","id":"p_1789773794611","minute":"","offsetX":1,"pos":"DC","yellows":"","goals":"","reds":""},{"goals":"","pos":"EI","reds":"","yellows":"","id":"p_1789773801135","offsetX":0,"minute":"","assists":"","rating":"6.0","offsetY":34,"subOut":""},{"pos":"0","yellows":"","rating":"","subOut":"","id":"","goals":"","reds":"","minute":"","assists":""},{"rating":"","subOut":"","yellows":"","pos":"0","reds":"","minute":"","goals":"","id":"","assists":""},{"pos":"0","assists":"","rating":"","id":"","subOut":"","goals":"","reds":"","minute":"","yellows":""},{"pos":"0","reds":"","yellows":"","goals":"","rating":"","subOut":"","id":"","minute":"","assists":""},{"assists":"","id":"","subOut":"","rating":"","reds":"","pos":"0","minute":"","yellows":"","goals":""},{"reds":"","goals":"","assists":"","id":"","minute":"","pos":"0","yellows":"","subOut":"","rating":""}],"aScoreVuelta":"1","mvpVuelta":"p_1789775480517","hScoreVuelta":"3","id":"qf4","hScore":"3","next":"sf2","nextPos":"away","formationHome":"4-3-3","aScore":"1","home":"t8","mvpIda":"p_1789773699848","hScoreIda":"0"},"qf1":{"mvpVuelta":"p_1789775073065","formationHome":"4-2-3-1","hScore":"6","nextPos":"home","mvpIda":"p_1789775621551","lineupHome":[{"id":"p_1789775018408","reds":"","offsetX":-18,"goals":"","assists":"","offsetY":1,"minute":"","yellows":"","subOut":"","pos":"POR","rating":"6.3"},{"id":"p_1789775066982","yellows":"","goals":"","minute":"","reds":"","offsetX":-14,"subOut":"","assists":"","rating":"6.5","offsetY":-10,"pos":"LI"},{"yellows":"","minute":"","subOut":"","rating":"6.1","goals":"","pos":"DEF","assists":"","reds":"","offsetY":-13,"offsetX":-57,"id":"p_1789775039411"},{"reds":"","goals":"","id":"p_1789775048962","yellows":"","offsetX":-59,"minute":"","pos":"DEF","assists":"","subOut":"","offsetY":3,"rating":"6.7"},{"offsetX":-12,"id":"p_1789775059509","assists":"","goals":"1","offsetY":9,"minute":"","reds":"","yellows":"","subOut":"","pos":"LD","rating":"6.7"},{"minute":"","id":"p_1789775087509","yellows":"","subOut":"","rating":"6.2","goals":"","assists":"","reds":"","offsetY":-2,"offsetX":9,"pos":"MI"},{"offsetX":-89,"assists":"","pos":"MCD","goals":"","offsetY":23,"id":"p_1789775025113","minute":"","yellows":"","rating":"5.9","subOut":"","reds":""},{"offsetY":-2,"subOut":"","reds":"","rating":"9.0","assists":"1","offsetX":65,"id":"p_1789775078995","minute":"","goals":"2","yellows":"","pos":"MCO"},{"reds":"","id":"p_1789775073065","yellows":"","offsetX":-90,"subOut":"","rating":"8.2","goals":"1","offsetY":-42,"pos":"MCD","minute":"","assists":"2"},{"reds":"","id":"p_1789775107003","yellows":"","offsetX":1,"subOut":"","goals":"","rating":"6.1","offsetY":-9,"pos":"MD","minute":"","assists":""},{"yellows":"","id":"p_1789775096290","minute":"","reds":"","goals":"","subOut":"","rating":"5.5","assists":"1","offsetY":5,"pos":"DC","offsetX":26},{"subOut":"C. Ronaldo","yellows":"","reds":"","rating":"8.0","minute":"45","id":"p_1789777120874","offsetY":0,"assists":"","goals":"2","pos":"0","offsetX":0},{"pos":"0","offsetX":0,"assists":"2","goals":"","offsetY":0,"minute":"45","rating":"7.4","yellows":"","reds":"","subOut":"De Frutos","id":"p_1789777103078"},{"reds":"","goals":"","yellows":"","pos":"0","minute":"45","offsetX":0,"assists":"","id":"p_1789777113524","subOut":"Emre Can","offsetY":0,"rating":"7.0"},{"pos":"0","offsetX":0,"offsetY":0,"assists":"","rating":"","subOut":"","goals":"","id":"","reds":"","minute":"","yellows":""},{"yellows":"","reds":"","subOut":"","rating":"","offsetX":0,"pos":"0","id":"","minute":"","offsetY":0,"assists":"","goals":""},{"reds":"","offsetY":0,"subOut":"","assists":"","rating":"","offsetX":0,"minute":"","goals":"","pos":"0","yellows":"","id":""}],"hScoreVuelta":"5","aScore":"0","id":"qf1","away":"t9","lineupAway":[{"yellows":"","minute":"","id":"p_1789775584651","rating":"5.3","subOut":"","goals":"","pos":"POR","assists":"","offsetY":4,"reds":"","offsetX":22},{"yellows":"","pos":"LD","goals":"","id":"p_1789775621551","minute":"","offsetX":15,"rating":"6.8","assists":"","subOut":"","reds":"","offsetY":0},{"id":"p_1789775592282","pos":"DEF","yellows":"","rating":"6.9","subOut":"","offsetX":74,"goals":"","offsetY":-9,"minute":"","assists":"","reds":""},{"rating":"6.7","pos":"DEF","yellows":"","subOut":"","reds":"","minute":"","id":"p_1789777429339","offsetY":3,"goals":"","assists":"","offsetX":75},{"pos":"DEF","yellows":"","goals":"","minute":"","id":"p_1789775611378","offsetX":73,"reds":"","rating":"6.7","assists":"","subOut":"","offsetY":6},{"pos":"LI","goals":"","offsetX":11,"reds":"","assists":"","offsetY":-7,"minute":"","yellows":"","rating":"6.3","id":"p_1789775601169","subOut":""},{"reds":"","goals":"","offsetX":35,"assists":"","offsetY":60,"pos":"MC","minute":"","yellows":"","id":"p_1789775646388","subOut":"","rating":"6.1"},{"minute":"","yellows":"","subOut":"","rating":"6.9","id":"p_1789775636385","goals":"","assists":"1","offsetY":4,"reds":"","pos":"MCO","offsetX":-61},{"goals":"","assists":"","offsetY":-48,"pos":"MC","minute":"","reds":"","rating":"6.4","offsetX":37,"subOut":"","id":"p_1789775627460","yellows":""},{"assists":"","offsetY":2,"minute":"","goals":"1","reds":"","subOut":"","offsetX":-5,"rating":"6.9","id":"p_1789775662456","yellows":"","pos":"DC"},{"minute":"","yellows":"","subOut":"","rating":"6.0","id":"p_1789777453788","goals":"","assists":"","offsetY":-5,"reds":"","pos":"DC","offsetX":-17},{"assists":"","minute":"45","id":"p_1789775654531","offsetY":0,"rating":"5.9","subOut":"F. Torres","goals":"","pos":"0","offsetX":0,"yellows":"","reds":""},{"minute":"45","assists":"","id":"p_1789775669385","offsetY":0,"subOut":"A. Rrahmani","rating":"7.1","offsetX":0,"goals":"","yellows":"","reds":"","pos":"0"},{"id":"","rating":"","yellows":"","subOut":"","reds":"","pos":"0","minute":"","offsetY":0,"goals":"","assists":"","offsetX":0},{"reds":"","assists":"","goals":"","minute":"","offsetY":0,"offsetX":0,"subOut":"","rating":"","yellows":"","pos":"0","id":""},{"minute":"","assists":"","offsetY":0,"subOut":"","rating":"","goals":"","offsetX":0,"yellows":"","pos":"0","reds":"","id":""},{"offsetX":0,"id":"","pos":"0","offsetY":0,"assists":"","rating":"","subOut":"","minute":"","goals":"","yellows":"","reds":""}],"aScoreIda":"0","hScoreIda":"1","home":"t6","aScoreVuelta":"0","formationAway":"5-3-2","next":"sf1"},"sf1":{"hScoreIda":"2","mvpIda":"p_1789777120874","aScore":"1","formationAway":"4-5-1","home":"t6","nextPos":"home","id":"sf1","hScore":"3","next":"final","hScoreVuelta":"1","mvpVuelta":"p_1789775087509","aScoreVuelta":"0","lineupAway":[{"id":"p_1789758556104","pos":"POR","rating":"6.3","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":10,"offsetY":1},{"id":"p_1789758637752","pos":"LD","rating":"6.7","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":17,"offsetY":-4},{"id":"p_1789775839120","pos":"DEF","rating":"6.4","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":72,"offsetY":0},{"id":"p_1789758579203","pos":"DEF","rating":"6.8","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":71,"offsetY":5},{"id":"p_1789758567289","pos":"LI","rating":"6.7","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":26,"offsetY":14},{"id":"p_1789758622148","pos":"MD","rating":"6.4","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-15,"offsetY":-3},{"id":"p_1789758655992","pos":"MC","rating":"7.0","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":18,"offsetY":13},{"id":"p_1789758676351","pos":"MCD","rating":"7.1","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":88,"offsetY":-1},{"id":"p_1789775845294","pos":"MC","rating":"7.1","minute":"","subOut":"","goals":"","assists":"1","yellows":"","reds":"","offsetX":17,"offsetY":-20},{"id":"p_1789758646366","pos":"MI","rating":"6.6","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-24,"offsetY":0},{"id":"p_1789758690682","pos":"DC","rating":"5.9","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-18,"offsetY":-1},{"id":"p_1789758716065","pos":"0","rating":"6.9","minute":"40","subOut":"Lewandowski","goals":"1","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"p_1789775859390","pos":"0","rating":"6.2","minute":"56","subOut":"Grimaldo","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0}],"formationHome":"4-2-3-1","lineupHome":[{"id":"p_1789775018408","pos":"POR","rating":"7.2","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-24,"offsetY":2},{"id":"p_1789775066982","pos":"LI","rating":"7.0","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-31,"offsetY":-4},{"id":"p_1789775039411","pos":"DEF","rating":"6.9","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-83,"offsetY":-10},{"id":"p_1789775048962","pos":"DEF","rating":"7.1","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-78,"offsetY":-2},{"id":"p_1789775059509","pos":"LD","rating":"6.4","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-29,"offsetY":5},{"id":"p_1789775087509","pos":"MI","rating":"7.4","minute":"","subOut":"","goals":"1","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"p_1789777113524","pos":"MCD","rating":"7.8","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-88,"offsetY":20},{"id":"p_1789775078995","pos":"MCO","rating":"6.8","minute":"","subOut":"","goals":"","assists":"2","yellows":"","reds":"","offsetX":55,"offsetY":-6},{"id":"p_1789775073065","pos":"MCD","rating":"6.9","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-88,"offsetY":-38},{"id":"p_1789777103078","pos":"MD","rating":"6.6","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-1,"offsetY":-13},{"id":"p_1789775096290","pos":"DC","rating":"5.9","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":14,"offsetY":1},{"id":"p_1789777120874","pos":"0","rating":"7.9","minute":"30","subOut":"C. Ronaldo","goals":"2","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0}],"away":"t2","aScoreIda":"1"},"sf2":{"formationHome":"4-3-3","away":"t8","hScoreVuelta":"2","hScoreIda":"4","lineupHome":[{"minute":"","assists":"","id":"p_1789774845324","offsetY":-1,"subOut":"","rating":"6.1","offsetX":-16,"goals":"","yellows":"","reds":"","pos":"POR"},{"rating":"6.6","pos":"LI","subOut":"","yellows":"","minute":"","offsetY":-12,"assists":"","goals":"","reds":"","offsetX":-13,"id":"p_1789774879200"},{"id":"p_1789774864561","rating":"8.0","subOut":"","yellows":"","minute":"","pos":"DEF","offsetY":-6,"assists":"","goals":"","offsetX":-49,"reds":""},{"yellows":"","minute":"","subOut":"","rating":"7.1","goals":"","reds":"","assists":"","id":"p_1789774855109","offsetY":2,"pos":"DEF","offsetX":-49},{"yellows":"","minute":"","pos":"LD","rating":"6.4","goals":"","subOut":"","id":"p_1789774872895","assists":"","offsetY":8,"reds":"","offsetX":-17},{"reds":"","id":"p_1789774897178","yellows":"","offsetX":-31,"subOut":"","rating":"6.5","goals":"","offsetY":33,"minute":"","pos":"MC","assists":""},{"reds":"","assists":"","minute":"","goals":"","offsetY":73,"offsetX":-31,"subOut":"","rating":"6.9","yellows":"","id":"p_1789776991799","pos":"MC"},{"reds":"","subOut":"","yellows":"","rating":"7.8","minute":"","offsetY":-106,"pos":"MCO","goals":"1","assists":"1","offsetX":27,"id":"p_1789774903802"},{"id":"p_1789774926829","offsetX":-1,"assists":"","goals":"","pos":"EI","offsetY":-28,"minute":"","rating":"5.8","yellows":"","subOut":"","reds":""},{"rating":"9.3","subOut":"","yellows":"","pos":"DC","minute":"","offsetY":8,"id":"p_1789774920173","assists":"","reds":"","goals":"5","offsetX":12},{"assists":"2","minute":"","offsetY":35,"subOut":"","rating":"7.2","offsetX":-3,"goals":"","id":"p_1789774890194","yellows":"","reds":"","pos":"ED"},{"reds":"","goals":"","yellows":"","pos":"0","offsetX":0,"minute":"","id":"","assists":"","offsetY":0,"subOut":"","rating":""},{"pos":"0","yellows":"","id":"","rating":"","subOut":"","offsetX":0,"goals":"","minute":"","offsetY":0,"assists":"","reds":""},{"rating":"","id":"","subOut":"","offsetY":0,"assists":"","minute":"","offsetX":0,"pos":"0","yellows":"","goals":"","reds":""},{"offsetX":0,"id":"","offsetY":0,"assists":"","pos":"0","rating":"","subOut":"","minute":"","goals":"","yellows":"","reds":""},{"offsetX":0,"pos":"0","offsetY":0,"reds":"","assists":"","goals":"","rating":"","id":"","subOut":"","yellows":"","minute":""},{"yellows":"","minute":"","reds":"","goals":"","id":"","subOut":"","rating":"","assists":"","offsetY":0,"offsetX":0,"pos":"0"}],"mvpIda":"p_1789774920173","aScoreIda":"2","next":"final","lineupAway":[{"yellows":"","pos":"POR","subOut":"","rating":"4.3","reds":"","offsetX":12,"minute":"","offsetY":0,"goals":"","id":"p_1789775412094","assists":""},{"subOut":"","rating":"6.5","yellows":"","minute":"","id":"p_1789775447231","offsetY":260,"assists":"","reds":"","pos":"LI","offsetX":21,"goals":""},{"reds":"","goals":"","yellows":"","pos":"DEF","minute":"","id":"p_1789775420557","offsetX":39,"assists":"","offsetY":3,"subOut":"","rating":"7.1"},{"subOut":"","offsetY":4,"rating":"7.4","assists":"","minute":"","offsetX":42,"id":"p_1789775428209","yellows":"","reds":"","pos":"DEF","goals":""},{"id":"p_1789775438389","pos":"LD","yellows":"","reds":"","offsetX":21,"goals":"","rating":"6.6","subOut":"","offsetY":-262,"minute":"","assists":""},{"yellows":"","minute":"","goals":"","reds":"","id":"p_1789775453826","subOut":"","rating":"7.3","assists":"1","offsetY":158,"pos":"MC","offsetX":23},{"assists":"","minute":"","pos":"MC","offsetY":-54,"rating":"6.8","goals":"1","subOut":"","offsetX":22,"yellows":"","reds":"","id":"p_1789777342145"},{"reds":"","assists":"","goals":"","minute":"","offsetY":-102,"offsetX":-31,"subOut":"","rating":"7.4","pos":"MCO","yellows":"","id":"p_1789775462666"},{"reds":"","goals":"","yellows":"","id":"p_1789775487303","offsetX":2,"minute":"","pos":"EI","assists":"","offsetY":240,"subOut":"","rating":"6.7"},{"id":"p_1789775480517","offsetX":-7,"assists":"1","goals":"2","pos":"DC","offsetY":1,"minute":"","yellows":"","rating":"7.6","subOut":"","reds":""},{"rating":"6.5","subOut":"","offsetY":-243,"assists":"1","id":"p_1789775470223","offsetX":2,"minute":"","pos":"ED","yellows":"","goals":"","reds":""},{"id":"","assists":"","goals":"","offsetY":0,"minute":"","offsetX":0,"reds":"","rating":"","pos":"0","subOut":"","yellows":""},{"offsetX":0,"reds":"","offsetY":0,"id":"","assists":"","subOut":"","rating":"","goals":"","pos":"0","minute":"","yellows":""},{"assists":"","minute":"","offsetY":0,"rating":"","pos":"0","subOut":"","goals":"","id":"","offsetX":0,"yellows":"","reds":""},{"yellows":"","minute":"","pos":"0","rating":"","goals":"","subOut":"","id":"","assists":"","offsetY":0,"reds":"","offsetX":0},{"offsetY":0,"subOut":"","reds":"","rating":"","assists":"","offsetX":0,"id":"","minute":"","goals":"","yellows":"","pos":"0"},{"id":"","pos":"0","reds":"","yellows":"","offsetX":0,"goals":"","rating":"","subOut":"","offsetY":0,"minute":"","assists":""}],"aScore":"3","hScore":"6","formationAway":"4-3-3","aScoreVuelta":"1","mvpVuelta":"p_1789774903802","home":"t5","nextPos":"away","id":"sf2"},"tournamentMvp":"p_1789774920173","initialTies":4,"trophyUrl":"https://upload.wikimedia.org/wikipedia/commons/b/b1/UEFA_-_Champions_League.png?utm_source=es.wikipedia.org&utm_campaign=index&utm_content=original"}}],"bracket":{"final":{"next":null,"hScore":"5","lineupHome":[{"offsetX":-25,"pos":"POR","offsetY":0,"assists":"","rating":"6.0","subOut":"","id":"p_1789775018408","reds":"","goals":"","minute":"","yellows":""},{"rating":"7.1","subOut":"","yellows":"","pos":"LI","id":"p_1789775066982","reds":"","minute":"","offsetY":-3,"goals":"","assists":"","offsetX":0},{"reds":"","offsetX":-59,"offsetY":-12,"assists":"","pos":"DEF","goals":"","subOut":"","id":"p_1789775048962","rating":"6.7","minute":"","yellows":""},{"assists":"","minute":"","pos":"DEF","offsetY":1,"rating":"7.3","goals":"","subOut":"","offsetX":-64,"yellows":"","id":"p_1789775039411","reds":""},{"offsetX":-16,"reds":"","offsetY":11,"assists":"","id":"p_1789775059509","goals":"","subOut":"","pos":"LD","rating":"6.6","minute":"","yellows":""},{"pos":"MI","offsetX":13,"goals":"","assists":"","offsetY":5,"minute":"","yellows":"","rating":"6.4","reds":"","subOut":"","id":"p_1789775087509"},{"goals":"","yellows":"","minute":"","id":"p_1789777113524","pos":"MCD","rating":"7.0","reds":"","subOut":"","assists":"","offsetY":23,"offsetX":-84},{"id":"p_1789775078995","offsetX":63,"assists":"","offsetY":-7,"goals":"1","minute":"","reds":"","yellows":"","subOut":"","rating":"7.8","pos":"MCO"},{"id":"p_1789775073065","goals":"","offsetX":-82,"assists":"","reds":"","offsetY":-20,"pos":"MCD","minute":"","yellows":"","rating":"7.5","subOut":""},{"reds":"","subOut":"","yellows":"","rating":"8.4","minute":"","offsetY":-14,"pos":"MD","goals":"","assists":"2","offsetX":18,"id":"p_1789777103078"},{"pos":"DC","id":"p_1789775096290","yellows":"","reds":"","offsetX":26,"goals":"1","rating":"8.9","subOut":"","offsetY":2,"minute":"","assists":"1"},{"offsetX":0,"id":"p_1789777120874","offsetY":0,"assists":"","subOut":"Son Heung-min","rating":"10","reds":"","minute":"45","yellows":"","pos":"0","goals":"3"},{"goals":"","pos":"0","assists":"","offsetY":0,"minute":"","reds":"","offsetX":0,"rating":"","subOut":"","yellows":"","id":""},{"pos":"0","offsetX":0,"offsetY":0,"assists":"","rating":"","subOut":"","goals":"","reds":"","minute":"","yellows":"","id":""},{"yellows":"","pos":"0","subOut":"","rating":"","offsetX":0,"reds":"","minute":"","offsetY":0,"assists":"","goals":"","id":""},{"reds":"","goals":"","id":"","yellows":"","minute":"","offsetX":0,"assists":"","offsetY":0,"subOut":"","pos":"0","rating":""},{"pos":"0","yellows":"","minute":"","goals":"","rating":"","subOut":"","assists":"","offsetY":0,"reds":"","offsetX":0,"id":""}],"away":"t5","formationHome":"4-2-3-1","lineupAway":[{"assists":"","minute":"","offsetY":1,"subOut":"","rating":"4.0","goals":"","offsetX":19,"yellows":"","reds":"","pos":"POR","id":"p_1789774845324"},{"reds":"","goals":"","yellows":"","pos":"LD","offsetX":11,"minute":"","assists":"","id":"p_1789774872895","offsetY":6,"subOut":"","rating":"5.2"},{"reds":"","goals":"","yellows":"","id":"p_1789774864561","minute":"","offsetX":79,"pos":"DEF","assists":"","subOut":"","offsetY":4,"rating":"6.1"},{"id":"p_1789774855109","yellows":"","pos":"DEF","rating":"5.9","subOut":"","offsetX":77,"offsetY":1,"minute":"","goals":"","reds":"","assists":""},{"id":"p_1789774879200","pos":"LI","yellows":"","rating":"6.0","subOut":"","offsetX":9,"minute":"","offsetY":5,"goals":"","assists":"","reds":""},{"pos":"MC","offsetX":36,"offsetY":71,"reds":"","assists":"","goals":"","rating":"6.1","subOut":"","yellows":"","minute":"","id":"p_1789774897178"},{"id":"p_1789774903802","yellows":"","subOut":"","rating":"6.6","offsetX":-32,"reds":"","minute":"","offsetY":1,"pos":"MCO","assists":"","goals":""},{"goals":"","pos":"MC","reds":"","yellows":"","offsetX":37,"minute":"","assists":"1","id":"p_1789776991799","offsetY":-55,"rating":"7.0","subOut":""},{"minute":"","yellows":"","subOut":"","rating":"7.8","goals":"1","assists":"","reds":"","pos":"ED","offsetY":-28,"id":"p_1789774890194","offsetX":-3},{"reds":"","goals":"","offsetX":-11,"assists":"","offsetY":1,"pos":"DC","minute":"","id":"p_1789774920173","yellows":"","subOut":"","rating":"6.7"},{"id":"p_1789774926829","pos":"EI","yellows":"","reds":"","offsetX":0,"goals":"","rating":"6.1","subOut":"","offsetY":28,"assists":"","minute":""},{"rating":"","pos":"0","subOut":"","yellows":"","reds":"","minute":"","goals":"","offsetY":0,"id":"","assists":"","offsetX":0},{"pos":"0","yellows":"","rating":"","subOut":"","offsetX":0,"id":"","goals":"","reds":"","offsetY":0,"minute":"","assists":""},{"rating":"","yellows":"","subOut":"","pos":"0","id":"","minute":"","reds":"","offsetY":0,"goals":"","assists":"","offsetX":0},{"yellows":"","minute":"","subOut":"","rating":"","goals":"","reds":"","assists":"","id":"","pos":"0","offsetY":0,"offsetX":0},{"id":"","yellows":"","goals":"","minute":"","reds":"","offsetX":0,"assists":"","subOut":"","rating":"","offsetY":0,"pos":"0"},{"assists":"","minute":"","pos":"0","offsetY":0,"goals":"","rating":"","subOut":"","offsetX":0,"yellows":"","id":"","reds":""}],"mvp":"p_1789777120874","id":"final","home":"t6","formationAway":"4-3-3","aScore":"1"},"qf3":{"mvpIda":"p_1789774920173","hScoreIda":"4","home":"t5","aScore":"2","next":"sf2","hScore":"13","aScoreVuelta":"2","formationHome":"4-3-3","nextPos":"home","hScoreVuelta":"9","mvpVuelta":"p_1789774920173","formationAway":"4-2-3-1","lineupAway":[{"assists":"","goals":"","offsetY":6,"id":"p_1789774078106","minute":"","pos":"POR","offsetX":25,"reds":"","rating":"4.7","subOut":"","yellows":""},{"rating":"6.7","subOut":"","offsetY":278,"assists":"","pos":"LD","offsetX":43,"minute":"","id":"p_1789774105748","yellows":"","goals":"","reds":""},{"id":"p_1789774095752","offsetX":65,"offsetY":-3,"assists":"","pos":"DEF","rating":"6.6","subOut":"","goals":"","minute":"","reds":"","yellows":""},{"subOut":"","offsetY":6,"rating":"7.3","assists":"","minute":"","offsetX":68,"reds":"","yellows":"","pos":"DEF","id":"p_1789774085024","goals":""},{"subOut":"","rating":"7.0","yellows":"","minute":"","pos":"LI","offsetY":-264,"reds":"","assists":"","offsetX":30,"goals":"","id":"p_1789775962891"},{"goals":"","yellows":"","minute":"","pos":"MD","id":"p_1789774113394","rating":"6.2","reds":"","subOut":"","assists":"","offsetY":2,"offsetX":24},{"assists":"","pos":"MI","minute":"","offsetY":219,"rating":"5.9","goals":"","subOut":"","offsetX":35,"yellows":"","id":"p_1789774164647","reds":""},{"offsetY":58,"reds":"","subOut":"","assists":"","rating":"6.6","offsetX":61,"minute":"","goals":"","id":"p_1789774120097","pos":"MC","yellows":""},{"id":"p_1789774132131","reds":"","goals":"","yellows":"","offsetX":59,"minute":"","assists":"","subOut":"","offsetY":-111,"rating":"6.8","pos":"MC"},{"rating":"6.4","subOut":"","yellows":"1","pos":"MCO","minute":"","id":"p_1789774126201","offsetY":-152,"assists":"1","offsetX":-34,"goals":"","reds":""},{"assists":"","id":"p_1789774140350","minute":"","offsetY":0,"rating":"6.5","goals":"2","subOut":"","offsetX":0,"pos":"DC","yellows":"","reds":""},{"offsetX":0,"reds":"","offsetY":0,"assists":"1","pos":"0","goals":"","subOut":"Álvaro García","rating":"6.8","id":"p_1789774172060","minute":"50","yellows":""},{"assists":"","pos":"0","id":"","goals":"","minute":"","rating":"","yellows":"","subOut":"","reds":""},{"id":"","yellows":"","goals":"","pos":"0","minute":"","rating":"","assists":"","subOut":"","reds":""},{"assists":"","id":"","minute":"","rating":"","goals":"","subOut":"","pos":"0","yellows":"","reds":""},{"subOut":"","rating":"","reds":"","assists":"","minute":"","id":"","goals":"","yellows":"","pos":"0"},{"rating":"","id":"","yellows":"","subOut":"","pos":"0","reds":"","minute":"","goals":"","assists":""}],"id":"qf3","away":"t3","aScoreIda":"0","lineupHome":[{"goals":"","offsetX":-28,"pos":"POR","reds":"","assists":"","offsetY":6,"id":"p_1789774845324","minute":"","yellows":"","rating":"5.8","subOut":""},{"yellows":"","minute":"","subOut":"","rating":"6.9","goals":"","assists":"","reds":"","pos":"LD","id":"p_1789774879200","offsetY":0,"offsetX":0},{"offsetX":-64,"id":"p_1789774864561","reds":"","offsetY":2,"assists":"","subOut":"","rating":"7.4","goals":"","minute":"","pos":"DEF","yellows":""},{"offsetX":-60,"assists":"","pos":"DEF","goals":"","id":"p_1789774855109","offsetY":10,"minute":"","rating":"6.7","yellows":"","subOut":"","reds":""},{"yellows":"","subOut":"","reds":"","pos":"LI","rating":"7.4","minute":"","id":"p_1789774872895","goals":"","assists":""},{"reds":"","goals":"","id":"p_1789774897178","yellows":"","offsetX":-20,"minute":"","pos":"MC","assists":"1","subOut":"","offsetY":42,"rating":"7.1"},{"assists":"3","minute":"","offsetY":7,"id":"p_1789774903802","subOut":"","rating":"7.7","offsetX":61,"goals":"","yellows":"","reds":"","pos":"MCO"},{"subOut":"","rating":"6.8","yellows":"","minute":"","reds":"","offsetY":-47,"id":"p_1789776991799","assists":"1","pos":"MC","offsetX":-13,"goals":""},{"offsetX":1,"pos":"ED","offsetY":238,"assists":"","id":"p_1789774890194","rating":"6.6","subOut":"","goals":"","minute":"","yellows":"","reds":""},{"pos":"DC","yellows":"","goals":"13","minute":"","id":"p_1789774920173","offsetX":22,"reds":"","assists":"","rating":"10","subOut":"","offsetY":1},{"reds":"","yellows":"","offsetX":9,"pos":"EI","goals":"","subOut":"","rating":"7.1","id":"p_1789774926829","offsetY":-224,"minute":"","assists":"3"},{"yellows":"","goals":"","minute":"","pos":"0","reds":"","assists":"","subOut":"","id":"","rating":""},{"rating":"","pos":"0","subOut":"","assists":"","reds":"","minute":"32","goals":"","id":"","yellows":""},{"id":"","yellows":"","subOut":"","rating":"","reds":"","minute":"","pos":"0","assists":"","goals":""},{"id":"","pos":"0","reds":"","assists":"","goals":"","rating":"","subOut":"","yellows":"","minute":""},{"subOut":"","rating":"","assists":"","minute":"","pos":"0","reds":"","yellows":"","goals":"","id":""},{"pos":"0","reds":"","yellows":"","goals":"","id":"","rating":"","subOut":"","minute":"","assists":""}]},"qf2":{"aScore":"0","lineupAway":[{"subOut":"","id":"p_1789775231868","rating":"4.5","offsetY":13,"assists":"","minute":"","offsetX":18,"reds":"","yellows":"","goals":"","pos":"POR"},{"reds":"1","subOut":"","rating":"6.1","yellows":"","minute":"","pos":"DEF","offsetY":31,"goals":"","assists":"","offsetX":21,"id":"p_1789775247612"},{"goals":"","offsetX":67,"pos":"DEF","reds":"","assists":"","offsetY":8,"id":"p_1789775238164","minute":"","yellows":"1","rating":"6.9","subOut":""},{"id":"p_1789775261127","yellows":"1","pos":"DEF","rating":"6.5","subOut":"","offsetX":21,"minute":"","goals":"","offsetY":-9,"reds":"","assists":""},{"id":"p_1789775272926","yellows":"","goals":"","minute":"","offsetX":41,"reds":"","subOut":"","assists":"","rating":"6.7","pos":"MCD","offsetY":105},{"goals":"","offsetX":35,"pos":"MCD","reds":"","assists":"","offsetY":128,"id":"p_1789775282335","minute":"","yellows":"","rating":"6.6","subOut":""},{"offsetX":-12,"pos":"MD","offsetY":-138,"id":"p_1789775254757","assists":"","rating":"6.0","subOut":"","minute":"","goals":"","yellows":"","reds":""},{"yellows":"","minute":"","subOut":"","rating":"5.8","goals":"","id":"p_1789775296339","reds":"","assists":"","offsetY":-72,"pos":"MCO","offsetX":-53},{"goals":"","pos":"MI","yellows":"","reds":"","id":"p_1789775306911","offsetX":-17,"minute":"","assists":"","rating":"6.0","offsetY":-8,"subOut":""},{"offsetX":0,"assists":"","id":"p_1789775267243","offsetY":0,"goals":"","minute":"","reds":"","subOut":"","yellows":"1","pos":"DC","rating":"6.3"},{"pos":"DC","rating":"6.0","yellows":"","subOut":"","reds":"","minute":"","offsetY":0,"goals":"","assists":"","offsetX":0,"id":"p_1789775288010"},{"id":"p_1789777253989","yellows":"","subOut":"A. Nusa","rating":"6.5","offsetX":0,"reds":"","minute":"56","offsetY":0,"assists":"","pos":"0","goals":""},{"goals":"","pos":"0","offsetX":0,"reds":"","assists":"","offsetY":0,"id":"p_1789777260015","minute":"56","yellows":"","rating":"5.1","subOut":"D. Berardi"},{"yellows":"","minute":"","subOut":"","id":"","rating":"","goals":"","assists":"","reds":"","pos":"0"},{"goals":"","pos":"0","id":"","yellows":"","reds":"","minute":"","assists":"","rating":"","subOut":""},{"reds":"","goals":"","yellows":"","pos":"0","minute":"","assists":"","subOut":"","id":"","rating":""},{"goals":"","assists":"","pos":"0","minute":"","reds":"","rating":"","subOut":"","yellows":"","id":""}],"lineupHome":[{"offsetX":-29,"assists":"","goals":"","offsetY":5,"pos":"POR","minute":"","reds":"","subOut":"","yellows":"","rating":"6.4","id":"p_1789758556104"},{"subOut":"","offsetY":-24,"rating":"6.3","assists":"","minute":"","offsetX":-31,"reds":"","pos":"LI","yellows":"","id":"p_1789758567289","goals":""},{"subOut":"","rating":"7.2","yellows":"","minute":"","reds":"","offsetY":-13,"pos":"DEF","assists":"","id":"p_1789775839120","offsetX":-72,"goals":""},{"reds":"","yellows":"","offsetX":-75,"pos":"DEF","goals":"","subOut":"","rating":"7.1","offsetY":9,"minute":"","assists":"","id":"p_1789758579203"},{"yellows":"","pos":"LD","minute":"","rating":"6.9","goals":"","subOut":"","assists":"","offsetY":24,"id":"p_1789758637752","reds":"","offsetX":-28},{"subOut":"","rating":"6.9","yellows":"","minute":"","reds":"","offsetY":142,"assists":"","id":"p_1789758676351","pos":"MCD","offsetX":-99,"goals":""},{"offsetX":-17,"pos":"MC","reds":"","offsetY":-2,"assists":"2","goals":"2","rating":"8.9","subOut":"","id":"p_1789758655992","minute":"","yellows":"1"},{"yellows":"","id":"p_1789775845294","minute":"","subOut":"","rating":"8.0","goals":"1","assists":"1","reds":"","offsetY":46,"pos":"MC","offsetX":-19},{"pos":"MI","reds":"","yellows":"","goals":"","offsetX":29,"rating":"7.6","subOut":"","offsetY":-231,"id":"p_1789758646366","assists":"","minute":""},{"offsetX":29,"offsetY":-6,"assists":"2","id":"p_1789758622148","subOut":"","rating":"8.3","reds":"","minute":"","pos":"MD","yellows":"","goals":""},{"assists":"2","minute":"","offsetY":-2,"reds":"","id":"p_1789758716065","goals":"6","offsetX":-10,"subOut":"","rating":"9.9","yellows":"","pos":"DC"},{"rating":"8.4","pos":"0","subOut":"Alexander-Arnold","offsetY":0,"assists":"1","offsetX":0,"minute":"45","yellows":"","goals":"","reds":"","id":"p_1789758699219"},{"id":"p_1789775859390","assists":"","goals":"","offsetY":0,"minute":"45","reds":"","offsetX":0,"rating":"6.5","subOut":"Grimaldo","pos":"0","yellows":""},{"reds":"","yellows":"","id":"p_1789758690682","offsetX":0,"subOut":"Burkardt","rating":"5.8","goals":"","pos":"0","offsetY":0,"minute":"45","assists":""},{"goals":"","assists":"","pos":"0","minute":"","reds":"","rating":"","subOut":"","yellows":"","id":""},{"subOut":"","rating":"","assists":"","minute":"","reds":"","pos":"0","id":"","yellows":"","goals":""},{"reds":"","id":"","assists":"","subOut":"","goals":"","rating":"","pos":"0","minute":"","yellows":""}],"next":"sf1","mvpIda":"p_1789758716065","aScoreIda":"0","mvpVuelta":"p_1789758716065","formationHome":"4-5-1","aScoreVuelta":"0","hScore":"9","id":"qf2","home":"t2","formationAway":"3-5-2","nextPos":"away","hScoreVuelta":"4","away":"t7","hScoreIda":"5"},"qf4":{"aScoreIda":"0","formationAway":"4-3-3","away":"t1","lineupHome":[{"goals":"","pos":"POR","assists":"","offsetY":0,"minute":"","reds":"","rating":"5.8","offsetX":0,"subOut":"","yellows":"","id":"p_1789775412094"},{"pos":"LD","yellows":"","rating":"6.9","subOut":"","offsetX":-23,"goals":"","offsetY":267,"id":"p_1789775438389","reds":"","minute":"","assists":""},{"assists":"","minute":"","offsetY":82,"subOut":"","rating":"6.4","goals":"","offsetX":-30,"yellows":"","reds":"","pos":"DEF","id":"p_1789775428209"},{"pos":"DEF","goals":"","yellows":"1","minute":"","reds":"","rating":"7.0","subOut":"","assists":"","offsetY":-91,"offsetX":-30,"id":"p_1789775420557"},{"rating":"6.9","pos":"LI","subOut":"","yellows":"","minute":"","offsetY":-273,"assists":"","goals":"","reds":"","id":"p_1789775447231","offsetX":-21},{"offsetX":-32,"pos":"MC","offsetY":174,"id":"p_1789777342145","reds":"","assists":"","goals":"1","rating":"7.3","subOut":"","yellows":"","minute":""},{"goals":"","pos":"MC","reds":"","yellows":"","offsetX":-34,"id":"p_1789775453826","minute":"","assists":"","offsetY":-56,"rating":"7.2","subOut":""},{"yellows":"","minute":"","rating":"7.1","pos":"MCO","goals":"","subOut":"","id":"p_1789775462666","assists":"","offsetY":-100,"offsetX":35,"reds":""},{"goals":"1","assists":"","offsetY":245,"pos":"ED","minute":"","reds":"","offsetX":-4,"rating":"6.7","subOut":"","yellows":"","id":"p_1789775470223"},{"reds":"","yellows":"","pos":"DC","offsetX":8,"subOut":"","goals":"1","rating":"7.6","offsetY":2,"id":"p_1789775480517","minute":"","assists":"1"},{"pos":"EI","offsetX":-1,"offsetY":-234,"assists":"1","rating":"8.0","subOut":"","goals":"","reds":"","minute":"","yellows":"","id":"p_1789775487303"},{"pos":"0","reds":"","assists":"","goals":"","id":"","rating":"","subOut":"","minute":"","yellows":""},{"pos":"0","reds":"","id":"","yellows":"","goals":"","rating":"","subOut":"","minute":"","assists":""},{"id":"","assists":"","subOut":"","rating":"","reds":"","pos":"0","minute":"","yellows":"","goals":""},{"id":"","pos":"0","assists":"","rating":"","subOut":"","minute":"","goals":"","reds":"","yellows":""},{"pos":"0","goals":"","assists":"","minute":"","reds":"","rating":"","subOut":"","yellows":"","id":""},{"assists":"","reds":"","minute":"","goals":"","subOut":"","rating":"","pos":"0","yellows":"","id":""}],"lineupAway":[{"goals":"","yellows":"","minute":"","pos":"POR","reds":"","rating":"6.9","subOut":"","id":"p_1789773699848","assists":"","offsetY":-1,"offsetX":9},{"id":"p_1789773765743","subOut":"","rating":"6.4","yellows":"","minute":"","offsetY":-2,"assists":"","reds":"","offsetX":19,"pos":"LD","goals":""},{"pos":"DEF","yellows":"","rating":"7.2","subOut":"","offsetX":39,"goals":"","offsetY":91,"reds":"","minute":"","assists":"","id":"p_1789773733507"},{"offsetX":41,"id":"p_1789773724813","assists":"","goals":"","pos":"DEF","offsetY":-84,"minute":"","rating":"7.1","yellows":"","subOut":"","reds":""},{"pos":"LI","offsetX":17,"assists":"","goals":"","offsetY":19,"id":"p_1789773755947","minute":"","rating":"6.9","yellows":"","reds":"","subOut":""},{"offsetY":170,"rating":"6.5","assists":"","subOut":"","offsetX":43,"pos":"MC","id":"p_1789773779792","minute":"","reds":"","goals":"","yellows":""},{"pos":"MC","yellows":"","rating":"7.0","offsetX":50,"subOut":"","id":"p_1789773786885","goals":"","reds":"","minute":"","offsetY":-51,"assists":""},{"assists":"","offsetY":-106,"reds":"","minute":"","goals":"1","id":"p_1789773772738","subOut":"","offsetX":-23,"rating":"6.9","yellows":"","pos":"MCO"},{"reds":"","subOut":"","rating":"6.2","yellows":"","minute":"","pos":"ED","offsetY":-27,"goals":"","assists":"","offsetX":0,"id":"p_1789773741881"},{"rating":"6.3","offsetY":-3,"subOut":"","assists":"1","id":"p_1789773794611","minute":"","offsetX":1,"pos":"DC","yellows":"","goals":"","reds":""},{"goals":"","pos":"EI","reds":"","yellows":"","id":"p_1789773801135","offsetX":0,"minute":"","assists":"","rating":"6.0","offsetY":34,"subOut":""},{"pos":"0","yellows":"","rating":"","subOut":"","id":"","goals":"","reds":"","minute":"","assists":""},{"rating":"","subOut":"","yellows":"","pos":"0","reds":"","minute":"","goals":"","id":"","assists":""},{"pos":"0","assists":"","rating":"","id":"","subOut":"","goals":"","reds":"","minute":"","yellows":""},{"pos":"0","reds":"","yellows":"","goals":"","rating":"","subOut":"","id":"","minute":"","assists":""},{"assists":"","id":"","subOut":"","rating":"","reds":"","pos":"0","minute":"","yellows":"","goals":""},{"reds":"","goals":"","assists":"","id":"","minute":"","pos":"0","yellows":"","subOut":"","rating":""}],"aScoreVuelta":"1","mvpVuelta":"p_1789775480517","hScoreVuelta":"3","id":"qf4","hScore":"3","next":"sf2","nextPos":"away","formationHome":"4-3-3","aScore":"1","home":"t8","mvpIda":"p_1789773699848","hScoreIda":"0"},"qf1":{"mvpVuelta":"p_1789775073065","formationHome":"4-2-3-1","hScore":"6","nextPos":"home","mvpIda":"p_1789775621551","lineupHome":[{"id":"p_1789775018408","reds":"","offsetX":-18,"goals":"","assists":"","offsetY":1,"minute":"","yellows":"","subOut":"","pos":"POR","rating":"6.3"},{"id":"p_1789775066982","yellows":"","goals":"","minute":"","reds":"","offsetX":-14,"subOut":"","assists":"","rating":"6.5","offsetY":-10,"pos":"LI"},{"yellows":"","minute":"","subOut":"","rating":"6.1","goals":"","pos":"DEF","assists":"","reds":"","offsetY":-13,"offsetX":-57,"id":"p_1789775039411"},{"reds":"","goals":"","id":"p_1789775048962","yellows":"","offsetX":-59,"minute":"","pos":"DEF","assists":"","subOut":"","offsetY":3,"rating":"6.7"},{"offsetX":-12,"id":"p_1789775059509","assists":"","goals":"1","offsetY":9,"minute":"","reds":"","yellows":"","subOut":"","pos":"LD","rating":"6.7"},{"minute":"","id":"p_1789775087509","yellows":"","subOut":"","rating":"6.2","goals":"","assists":"","reds":"","offsetY":-2,"offsetX":9,"pos":"MI"},{"offsetX":-89,"assists":"","pos":"MCD","goals":"","offsetY":23,"id":"p_1789775025113","minute":"","yellows":"","rating":"5.9","subOut":"","reds":""},{"offsetY":-2,"subOut":"","reds":"","rating":"9.0","assists":"1","offsetX":65,"id":"p_1789775078995","minute":"","goals":"2","yellows":"","pos":"MCO"},{"reds":"","id":"p_1789775073065","yellows":"","offsetX":-90,"subOut":"","rating":"8.2","goals":"1","offsetY":-42,"pos":"MCD","minute":"","assists":"2"},{"reds":"","id":"p_1789775107003","yellows":"","offsetX":1,"subOut":"","goals":"","rating":"6.1","offsetY":-9,"pos":"MD","minute":"","assists":""},{"yellows":"","id":"p_1789775096290","minute":"","reds":"","goals":"","subOut":"","rating":"5.5","assists":"1","offsetY":5,"pos":"DC","offsetX":26},{"subOut":"C. Ronaldo","yellows":"","reds":"","rating":"8.0","minute":"45","id":"p_1789777120874","offsetY":0,"assists":"","goals":"2","pos":"0","offsetX":0},{"pos":"0","offsetX":0,"assists":"2","goals":"","offsetY":0,"minute":"45","rating":"7.4","yellows":"","reds":"","subOut":"De Frutos","id":"p_1789777103078"},{"reds":"","goals":"","yellows":"","pos":"0","minute":"45","offsetX":0,"assists":"","id":"p_1789777113524","subOut":"Emre Can","offsetY":0,"rating":"7.0"},{"pos":"0","offsetX":0,"offsetY":0,"assists":"","rating":"","subOut":"","goals":"","id":"","reds":"","minute":"","yellows":""},{"yellows":"","reds":"","subOut":"","rating":"","offsetX":0,"pos":"0","id":"","minute":"","offsetY":0,"assists":"","goals":""},{"reds":"","offsetY":0,"subOut":"","assists":"","rating":"","offsetX":0,"minute":"","goals":"","pos":"0","yellows":"","id":""}],"hScoreVuelta":"5","aScore":"0","id":"qf1","away":"t9","lineupAway":[{"yellows":"","minute":"","id":"p_1789775584651","rating":"5.3","subOut":"","goals":"","pos":"POR","assists":"","offsetY":4,"reds":"","offsetX":22},{"yellows":"","pos":"LD","goals":"","id":"p_1789775621551","minute":"","offsetX":15,"rating":"6.8","assists":"","subOut":"","reds":"","offsetY":0},{"id":"p_1789775592282","pos":"DEF","yellows":"","rating":"6.9","subOut":"","offsetX":74,"goals":"","offsetY":-9,"minute":"","assists":"","reds":""},{"rating":"6.7","pos":"DEF","yellows":"","subOut":"","reds":"","minute":"","id":"p_1789777429339","offsetY":3,"goals":"","assists":"","offsetX":75},{"pos":"DEF","yellows":"","goals":"","minute":"","id":"p_1789775611378","offsetX":73,"reds":"","rating":"6.7","assists":"","subOut":"","offsetY":6},{"pos":"LI","goals":"","offsetX":11,"reds":"","assists":"","offsetY":-7,"minute":"","yellows":"","rating":"6.3","id":"p_1789775601169","subOut":""},{"reds":"","goals":"","offsetX":35,"assists":"","offsetY":60,"pos":"MC","minute":"","yellows":"","id":"p_1789775646388","subOut":"","rating":"6.1"},{"minute":"","yellows":"","subOut":"","rating":"6.9","id":"p_1789775636385","goals":"","assists":"1","offsetY":4,"reds":"","pos":"MCO","offsetX":-61},{"goals":"","assists":"","offsetY":-48,"pos":"MC","minute":"","reds":"","rating":"6.4","offsetX":37,"subOut":"","id":"p_1789775627460","yellows":""},{"assists":"","offsetY":2,"minute":"","goals":"1","reds":"","subOut":"","offsetX":-5,"rating":"6.9","id":"p_1789775662456","yellows":"","pos":"DC"},{"minute":"","yellows":"","subOut":"","rating":"6.0","id":"p_1789777453788","goals":"","assists":"","offsetY":-5,"reds":"","pos":"DC","offsetX":-17},{"assists":"","minute":"45","id":"p_1789775654531","offsetY":0,"rating":"5.9","subOut":"F. Torres","goals":"","pos":"0","offsetX":0,"yellows":"","reds":""},{"minute":"45","assists":"","id":"p_1789775669385","offsetY":0,"subOut":"A. Rrahmani","rating":"7.1","offsetX":0,"goals":"","yellows":"","reds":"","pos":"0"},{"id":"","rating":"","yellows":"","subOut":"","reds":"","pos":"0","minute":"","offsetY":0,"goals":"","assists":"","offsetX":0},{"reds":"","assists":"","goals":"","minute":"","offsetY":0,"offsetX":0,"subOut":"","rating":"","yellows":"","pos":"0","id":""},{"minute":"","assists":"","offsetY":0,"subOut":"","rating":"","goals":"","offsetX":0,"yellows":"","pos":"0","reds":"","id":""},{"offsetX":0,"id":"","pos":"0","offsetY":0,"assists":"","rating":"","subOut":"","minute":"","goals":"","yellows":"","reds":""}],"aScoreIda":"0","hScoreIda":"1","home":"t6","aScoreVuelta":"0","formationAway":"5-3-2","next":"sf1"},"sf1":{"hScoreIda":"2","mvpIda":"p_1789777120874","aScore":"1","formationAway":"4-5-1","home":"t6","nextPos":"home","id":"sf1","hScore":"3","next":"final","hScoreVuelta":"1","mvpVuelta":"p_1789775087509","aScoreVuelta":"0","lineupAway":[{"id":"p_1789758556104","pos":"POR","rating":"6.3","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":10,"offsetY":1},{"id":"p_1789758637752","pos":"LD","rating":"6.7","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":17,"offsetY":-4},{"id":"p_1789775839120","pos":"DEF","rating":"6.4","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":72,"offsetY":0},{"id":"p_1789758579203","pos":"DEF","rating":"6.8","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":71,"offsetY":5},{"id":"p_1789758567289","pos":"LI","rating":"6.7","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":26,"offsetY":14},{"id":"p_1789758622148","pos":"MD","rating":"6.4","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-15,"offsetY":-3},{"id":"p_1789758655992","pos":"MC","rating":"7.0","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":18,"offsetY":13},{"id":"p_1789758676351","pos":"MCD","rating":"7.1","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":88,"offsetY":-1},{"id":"p_1789775845294","pos":"MC","rating":"7.1","minute":"","subOut":"","goals":"","assists":"1","yellows":"","reds":"","offsetX":17,"offsetY":-20},{"id":"p_1789758646366","pos":"MI","rating":"6.6","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-24,"offsetY":0},{"id":"p_1789758690682","pos":"DC","rating":"5.9","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-18,"offsetY":-1},{"id":"p_1789758716065","pos":"0","rating":"6.9","minute":"40","subOut":"Lewandowski","goals":"1","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"p_1789775859390","pos":"0","rating":"6.2","minute":"56","subOut":"Grimaldo","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0}],"formationHome":"4-2-3-1","lineupHome":[{"id":"p_1789775018408","pos":"POR","rating":"7.2","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-24,"offsetY":2},{"id":"p_1789775066982","pos":"LI","rating":"7.0","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-31,"offsetY":-4},{"id":"p_1789775039411","pos":"DEF","rating":"6.9","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-83,"offsetY":-10},{"id":"p_1789775048962","pos":"DEF","rating":"7.1","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-78,"offsetY":-2},{"id":"p_1789775059509","pos":"LD","rating":"6.4","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-29,"offsetY":5},{"id":"p_1789775087509","pos":"MI","rating":"7.4","minute":"","subOut":"","goals":"1","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"p_1789777113524","pos":"MCD","rating":"7.8","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-88,"offsetY":20},{"id":"p_1789775078995","pos":"MCO","rating":"6.8","minute":"","subOut":"","goals":"","assists":"2","yellows":"","reds":"","offsetX":55,"offsetY":-6},{"id":"p_1789775073065","pos":"MCD","rating":"6.9","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-88,"offsetY":-38},{"id":"p_1789777103078","pos":"MD","rating":"6.6","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-1,"offsetY":-13},{"id":"p_1789775096290","pos":"DC","rating":"5.9","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":14,"offsetY":1},{"id":"p_1789777120874","pos":"0","rating":"7.9","minute":"30","subOut":"C. Ronaldo","goals":"2","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0}],"away":"t2","aScoreIda":"1"},"sf2":{"formationHome":"4-3-3","away":"t8","hScoreVuelta":"2","hScoreIda":"4","lineupHome":[{"minute":"","assists":"","id":"p_1789774845324","offsetY":-1,"subOut":"","rating":"6.1","offsetX":-16,"goals":"","yellows":"","reds":"","pos":"POR"},{"rating":"6.6","pos":"LI","subOut":"","yellows":"","minute":"","offsetY":-12,"assists":"","goals":"","reds":"","offsetX":-13,"id":"p_1789774879200"},{"id":"p_1789774864561","rating":"8.0","subOut":"","yellows":"","minute":"","pos":"DEF","offsetY":-6,"assists":"","goals":"","offsetX":-49,"reds":""},{"yellows":"","minute":"","subOut":"","rating":"7.1","goals":"","reds":"","assists":"","id":"p_1789774855109","offsetY":2,"pos":"DEF","offsetX":-49},{"yellows":"","minute":"","pos":"LD","rating":"6.4","goals":"","subOut":"","id":"p_1789774872895","assists":"","offsetY":8,"reds":"","offsetX":-17},{"reds":"","id":"p_1789774897178","yellows":"","offsetX":-31,"subOut":"","rating":"6.5","goals":"","offsetY":33,"minute":"","pos":"MC","assists":""},{"reds":"","assists":"","minute":"","goals":"","offsetY":73,"offsetX":-31,"subOut":"","rating":"6.9","yellows":"","id":"p_1789776991799","pos":"MC"},{"reds":"","subOut":"","yellows":"","rating":"7.8","minute":"","offsetY":-106,"pos":"MCO","goals":"1","assists":"1","offsetX":27,"id":"p_1789774903802"},{"id":"p_1789774926829","offsetX":-1,"assists":"","goals":"","pos":"EI","offsetY":-28,"minute":"","rating":"5.8","yellows":"","subOut":"","reds":""},{"rating":"9.3","subOut":"","yellows":"","pos":"DC","minute":"","offsetY":8,"id":"p_1789774920173","assists":"","reds":"","goals":"5","offsetX":12},{"assists":"2","minute":"","offsetY":35,"subOut":"","rating":"7.2","offsetX":-3,"goals":"","id":"p_1789774890194","yellows":"","reds":"","pos":"ED"},{"reds":"","goals":"","yellows":"","pos":"0","offsetX":0,"minute":"","id":"","assists":"","offsetY":0,"subOut":"","rating":""},{"pos":"0","yellows":"","id":"","rating":"","subOut":"","offsetX":0,"goals":"","minute":"","offsetY":0,"assists":"","reds":""},{"rating":"","id":"","subOut":"","offsetY":0,"assists":"","minute":"","offsetX":0,"pos":"0","yellows":"","goals":"","reds":""},{"offsetX":0,"id":"","offsetY":0,"assists":"","pos":"0","rating":"","subOut":"","minute":"","goals":"","yellows":"","reds":""},{"offsetX":0,"pos":"0","offsetY":0,"reds":"","assists":"","goals":"","rating":"","id":"","subOut":"","yellows":"","minute":""},{"yellows":"","minute":"","reds":"","goals":"","id":"","subOut":"","rating":"","assists":"","offsetY":0,"offsetX":0,"pos":"0"}],"mvpIda":"p_1789774920173","aScoreIda":"2","next":"final","lineupAway":[{"yellows":"","pos":"POR","subOut":"","rating":"4.3","reds":"","offsetX":12,"minute":"","offsetY":0,"goals":"","id":"p_1789775412094","assists":""},{"subOut":"","rating":"6.5","yellows":"","minute":"","id":"p_1789775447231","offsetY":260,"assists":"","reds":"","pos":"LI","offsetX":21,"goals":""},{"reds":"","goals":"","yellows":"","pos":"DEF","minute":"","id":"p_1789775420557","offsetX":39,"assists":"","offsetY":3,"subOut":"","rating":"7.1"},{"subOut":"","offsetY":4,"rating":"7.4","assists":"","minute":"","offsetX":42,"id":"p_1789775428209","yellows":"","reds":"","pos":"DEF","goals":""},{"id":"p_1789775438389","pos":"LD","yellows":"","reds":"","offsetX":21,"goals":"","rating":"6.6","subOut":"","offsetY":-262,"minute":"","assists":""},{"yellows":"","minute":"","goals":"","reds":"","id":"p_1789775453826","subOut":"","rating":"7.3","assists":"1","offsetY":158,"pos":"MC","offsetX":23},{"assists":"","minute":"","pos":"MC","offsetY":-54,"rating":"6.8","goals":"1","subOut":"","offsetX":22,"yellows":"","reds":"","id":"p_1789777342145"},{"reds":"","assists":"","goals":"","minute":"","offsetY":-102,"offsetX":-31,"subOut":"","rating":"7.4","pos":"MCO","yellows":"","id":"p_1789775462666"},{"reds":"","goals":"","yellows":"","id":"p_1789775487303","offsetX":2,"minute":"","pos":"EI","assists":"","offsetY":240,"subOut":"","rating":"6.7"},{"id":"p_1789775480517","offsetX":-7,"assists":"1","goals":"2","pos":"DC","offsetY":1,"minute":"","yellows":"","rating":"7.6","subOut":"","reds":""},{"rating":"6.5","subOut":"","offsetY":-243,"assists":"1","id":"p_1789775470223","offsetX":2,"minute":"","pos":"ED","yellows":"","goals":"","reds":""},{"id":"","assists":"","goals":"","offsetY":0,"minute":"","offsetX":0,"reds":"","rating":"","pos":"0","subOut":"","yellows":""},{"offsetX":0,"reds":"","offsetY":0,"id":"","assists":"","subOut":"","rating":"","goals":"","pos":"0","minute":"","yellows":""},{"assists":"","minute":"","offsetY":0,"rating":"","pos":"0","subOut":"","goals":"","id":"","offsetX":0,"yellows":"","reds":""},{"yellows":"","minute":"","pos":"0","rating":"","goals":"","subOut":"","id":"","assists":"","offsetY":0,"reds":"","offsetX":0},{"offsetY":0,"subOut":"","reds":"","rating":"","assists":"","offsetX":0,"id":"","minute":"","goals":"","yellows":"","pos":"0"},{"id":"","pos":"0","reds":"","yellows":"","offsetX":0,"goals":"","rating":"","subOut":"","offsetY":0,"minute":"","assists":""}],"aScore":"3","hScore":"6","formationAway":"4-3-3","aScoreVuelta":"1","mvpVuelta":"p_1789774903802","home":"t5","nextPos":"away","id":"sf2"},"tournamentMvp":"p_1789774920173","initialTies":4,"trophyUrl":"https://upload.wikimedia.org/wikipedia/commons/b/b1/UEFA_-_Champions_League.png?utm_source=es.wikipedia.org&utm_campaign=index&utm_content=original"},"teams":[{"players":[{"img":"https://img.sofascore.com/api/v1/player/308182/image","name":"Provedel","id":"p_1789773699848","num":""},{"img":"https://img.sofascore.com/api/v1/player/149734/image","name":"Laporte","num":"","id":"p_1789773724813"},{"num":"","id":"p_1789773733507","name":"Upamecano","img":"https://img.sofascore.com/api/v1/player/798583/image"},{"img":"https://img.sofascore.com/api/v1/player/931278/image","name":"Aí¯t-Nouri","id":"p_1789773741881","num":""},{"img":"https://img.sofascore.com/api/v1/player/792073/image","name":"Mendy","id":"p_1789773755947","num":""},{"id":"p_1789773765743","name":"Di Lorenzo","img":"https://img.sofascore.com/api/v1/player/153257/image","num":""},{"num":"","id":"p_1789773772738","img":"https://img.sofascore.com/api/v1/player/879346/image","name":"McTominay"},{"name":"Pedri","num":"","img":"https://img.sofascore.com/api/v1/player/992587/image","id":"p_1789773779792"},{"img":"https://img.sofascore.com/api/v1/player/902029/image","id":"p_1789773786885","num":"","name":"Vitinha"},{"id":"p_1789773794611","img":"https://img.sofascore.com/api/v1/player/818244/image","name":"Dembele","num":""},{"img":"https://img.sofascore.com/api/v1/player/182001/image","id":"p_1789773801135","name":"Carrasco","num":""},{"num":"","id":"p_1789776851134","name":"M. Ryan","img":"https://img.sofascore.com/api/v1/player/134029/image"},{"num":"","id":"p_1789776856332","name":"Boyomo","img":"https://img.sofascore.com/api/v1/player/1067582/image"},{"img":"https://img.sofascore.com/api/v1/player/353282/image","name":"O. Zubkov","id":"p_1789776864354","num":""},{"img":"https://img.sofascore.com/api/v1/player/347010/image","name":"Saint-Maximin","id":"p_1789776871582","num":""},{"num":"","name":"I. Muñoz","img":"https://img.sofascore.com/api/v1/player/1119586/image","id":"p_1789776881586"},{"img":"https://img.sofascore.com/api/v1/player/815637/image","name":"A. Vega","id":"p_1789776890229","num":""}],"squad":"","name":"CRTX","id":"t1","logo":"https://a.espncdn.com/combiner/i?img=/i/teamlogos/soccer/500/124.png","clubKey":"t1"},{"name":"HOPE","squad":"","logo":"https://a.espncdn.com/combiner/i?img=/i/teamlogos/soccer/500/382.png&h=200&w=200","players":[{"img":"https://img.sofascore.com/api/v1/player/8959/image","id":"p_1789758556104","num":"","name":"Neuer"},{"img":"https://img.sofascore.com/api/v1/player/998247/image","name":"Van de Ven","id":"p_1789758567289","num":""},{"name":"J. M. Gimenez","id":"p_1789758579203","img":"https://img.sofascore.com/api/v1/player/325355/image","num":""},{"img":"https://img.sofascore.com/api/v1/player/795064/image","id":"p_1789758622148","name":"Alexander-Arnold","num":""},{"num":"","img":"https://img.sofascore.com/api/v1/player/870360/image","id":"p_1789758637752","name":"Muñoz"},{"img":"https://img.sofascore.com/api/v1/player/177177/image","name":"Grimaldo","id":"p_1789758646366","num":""},{"name":"Modric","num":"","img":"https://img.sofascore.com/api/v1/player/15466/image","id":"p_1789758655992"},{"num":"","name":"í‡alhanoÄŸlu","img":"https://img.sofascore.com/api/v1/player/135700/image","id":"p_1789758676351"},{"img":"https://img.sofascore.com/api/v1/player/41789/image","name":"Lewandowski","id":"p_1789758690682","num":""},{"img":"https://img.sofascore.com/api/v1/player/19356/image","name":"I. Aspas","num":"","id":"p_1789758699219"},{"id":"p_1789758716065","img":"https://img.sofascore.com/api/v1/player/939830/image","name":"Burkardt","num":""},{"name":"David Soria","num":"","id":"p_1789775820981","img":"https://img.sofascore.com/api/v1/player/604258/image"},{"img":"https://img.sofascore.com/api/v1/player/286085/image","id":"p_1789775827345","num":"","name":"Bednarek"},{"img":"https://img.sofascore.com/api/v1/player/864169/image","name":"Pau Torres","num":"","id":"p_1789775839120"},{"num":"","name":"Aleix García","id":"p_1789775845294","img":"https://img.sofascore.com/api/v1/player/796047/image"},{"name":"D. Undav","num":"","id":"p_1789775852224","img":"https://img.sofascore.com/api/v1/player/794298/image"},{"img":"https://img.sofascore.com/api/v1/player/903324/image","name":"AktürkoÄŸlu","id":"p_1789775859390","num":""}],"id":"t2","clubKey":"t2"},{"name":"KOGA","logo":"https://a.espncdn.com/combiner/i?img=/i/teamlogos/soccer/500/132.png","id":"t3","squad":"","players":[{"img":"https://img.sofascore.com/api/v1/player/253809/image","name":"Rui Silva","num":"","id":"p_1789774078106"},{"id":"p_1789774085024","num":"","name":"Buongiorno","img":"https://img.sofascore.com/api/v1/player/870263/image"},{"name":"Schí¤r","num":"","img":"https://img.sofascore.com/api/v1/player/101882/image","id":"p_1789774095752"},{"name":"Carvajal","num":"","img":"https://img.sofascore.com/api/v1/player/138572/image","id":"p_1789774105748"},{"id":"p_1789774113394","num":"","name":"Koundé","img":"https://img.sofascore.com/api/v1/player/827212/image"},{"num":"","img":"https://img.sofascore.com/api/v1/player/331737/image","name":"Tielemans","id":"p_1789774120097"},{"name":"Dybala","num":"","img":"https://img.sofascore.com/api/v1/player/256219/image","id":"p_1789774126201"},{"name":"Guimarães","num":"","img":"https://img.sofascore.com/api/v1/player/866469/image","id":"p_1789774132131"},{"num":"","img":"https://img.sofascore.com/api/v1/player/1048422/image","name":"Ekitiké","id":"p_1789774140350"},{"id":"p_1789774164647","img":"https://img.sofascore.com/api/v1/player/345111/image","name":"Álvaro García","num":""},{"id":"p_1789774172060","name":"Laurienté","num":"","img":"https://img.sofascore.com/api/v1/player/932643/image"},{"name":"M. Perin","id":"p_1789775932267","num":"","img":"https://img.sofascore.com/api/v1/player/79645/image"},{"num":"","img":"https://img.sofascore.com/api/v1/player/74915/image","name":"Otamendi","id":"p_1789775938747"},{"name":"Kossounou","num":"","img":"https://img.sofascore.com/api/v1/player/973437/image","id":"p_1789775945209"},{"name":"Christensen","num":"","img":"https://img.sofascore.com/api/v1/player/186795/image","id":"p_1789775951129"},{"img":"https://img.sofascore.com/api/v1/player/927356/image","id":"p_1789775962891","name":"Neco Williams","num":""},{"img":"https://img.sofascore.com/api/v1/player/356398/image","name":"Maddison","id":"p_1789775969012","num":""}],"clubKey":"t3"},{"squad":"","name":"NIEVI","id":"t4","players":[{"name":"Maignan","num":"","img":"https://img.sofascore.com/api/v1/player/191210/image","id":"p_1789774602498"},{"img":"https://img.sofascore.com/api/v1/player/142622/image","name":"Rüdiger","id":"p_1789774614344","num":""},{"id":"p_1789774626175","img":"https://img.sofascore.com/api/v1/player/611210/image","num":"","name":"Mancini"},{"num":"","id":"p_1789774648964","name":"Dano","img":"https://fifaindex.com/notfound_0.webp"},{"id":"p_1789774667919","name":"Dimarco","num":"","img":"https://img.sofascore.com/api/v1/player/284361/image"},{"img":"https://img.sofascore.com/api/v1/player/250737/image","id":"p_1789774674662","num":"","name":"Rabiot"},{"img":"https://img.sofascore.com/api/v1/player/895324/image","id":"p_1789774681709","num":"","name":"Mac Allister"},{"num":"","img":"https://img.sofascore.com/api/v1/player/856714/image","name":"Rice","id":"p_1789774687786"},{"num":"","name":"Kane","img":"https://img.sofascore.com/api/v1/player/108579/image","id":"p_1789774694610"},{"id":"p_1789774705753","img":"https://img.sofascore.com/api/v1/player/783374/image","num":"","name":"I. Williams"},{"num":"","img":"https://img.sofascore.com/api/v1/player/934235/image","id":"p_1789774712827","name":"B. Saka"},{"name":"Lunin","num":"","img":"https://img.sofascore.com/api/v1/player/857574/image","id":"p_1789776613485"},{"num":"","id":"p_1789776619913","name":"Ridle Baku","img":"https://img.sofascore.com/api/v1/player/856553/image"},{"num":"","id":"p_1789776628109","name":"A. RaÈ›iu","img":"https://img.sofascore.com/api/v1/player/965031/image"},{"img":"https://img.sofascore.com/api/v1/player/115516/image","id":"p_1789776643477","num":"","name":"Freuler"},{"name":"Havertz","num":"","id":"p_1789776655217","img":"https://img.sofascore.com/api/v1/player/836705/image"},{"name":"Elanga","id":"p_1789776660905","num":"","img":"https://img.sofascore.com/api/v1/player/979232/image"}],"logo":"https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQR2rpWXuLA4lVyV8Zf81rBq8FUUB8sKphfB4yI_Vh0-g&s=10","clubKey":"t4"},{"name":"PAMER","logo":"https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d0/Logo_of_AC_Milan.svg/960px-Logo_of_AC_Milan.svg.png?utm_source=es.wikipedia.org&utm_campaign=index&utm_content=thumbnail","players":[{"num":"","name":"Joan García","img":"https://img.sofascore.com/api/v1/player/930267/image","id":"p_1789774845324"},{"num":"","id":"p_1789774855109","name":"Gvardiol","img":"https://img.sofascore.com/api/v1/player/964994/image"},{"num":"","id":"p_1789774864561","name":"Rúben Dias","img":"https://img.sofascore.com/api/v1/player/318941/image"},{"img":"https://img.sofascore.com/api/v1/player/353138/image","name":"Llorente","id":"p_1789774872895","num":""},{"id":"p_1789774879200","img":"https://img.sofascore.com/api/v1/player/355492/image","num":"","name":"Laimer"},{"img":"https://img.sofascore.com/api/v1/player/978838/image","id":"p_1789774890194","num":"","name":"Olise"},{"name":"Rodri","num":"","img":"https://img.sofascore.com/api/v1/player/827606/image","id":"p_1789774897178"},{"img":"https://img.sofascore.com/api/v1/player/893549/image","id":"p_1789774903802","num":"","name":"Reijnders"},{"num":"","img":"https://img.sofascore.com/api/v1/player/839956/image","name":"Haaland","id":"p_1789774920173"},{"num":"","id":"p_1789774926829","name":"Martinelli","img":"https://img.sofascore.com/api/v1/player/922573/image"},{"id":"p_1789774934970","img":"https://img.sofascore.com/api/v1/player/831424/image","name":"Reinildo","num":""},{"id":"p_1789776953469","img":"https://img.sofascore.com/api/v1/player/42209/image","name":"Dúbravka","num":""},{"img":"https://img.sofascore.com/api/v1/player/836168/image","name":"MilenkoviÄ‡","id":"p_1789776962233","num":""},{"num":"","id":"p_1789776975825","name":"Mauro Júnior","img":"https://img.sofascore.com/api/v1/player/893499/image"},{"num":"","id":"p_1789776984411","name":"C. Bradley","img":"https://img.sofascore.com/api/v1/player/1008402/image"},{"num":"","id":"p_1789776991799","name":"De Paul","img":"https://img.sofascore.com/api/v1/player/249399/image"},{"name":"Moise Kean","num":"","id":"p_1789776998539","img":"https://img.sofascore.com/api/v1/player/835601/image"}],"id":"t5","squad":"","clubKey":"t5"},{"squad":"","players":[{"num":"","id":"p_1789775018408","name":"Lammens","img":"https://img.sofascore.com/api/v1/player/964753/image"},{"name":"Emre Can","num":"","id":"p_1789775025113","img":"https://img.sofascore.com/api/v1/player/138156/image"},{"id":"p_1789775039411","img":"https://img.sofascore.com/api/v1/player/799046/image","num":"","name":"W. Anton"},{"id":"p_1789775048962","img":"https://img.sofascore.com/api/v1/player/807771/image","name":"D. Hancko","num":""},{"name":"Pedro Porro","num":"","id":"p_1789775059509","img":"https://img.sofascore.com/api/v1/player/913654/image"},{"num":"","id":"p_1789775066982","name":"Nuno Mendes","img":"https://img.sofascore.com/api/v1/player/989768/image"},{"img":"https://img.sofascore.com/api/v1/player/892673/image","name":"Tonali","id":"p_1789775073065","num":""},{"name":"Bellingham","num":"","id":"p_1789775078995","img":"https://img.sofascore.com/api/v1/player/991011/image"},{"name":"Mbappé","num":"","img":"https://img.sofascore.com/api/v1/player/826643/image","id":"p_1789775087509"},{"num":"","id":"p_1789775096290","name":"C. Ronaldo","img":"https://img.sofascore.com/api/v1/player/750/image"},{"name":"De Frutos","id":"p_1789775107003","num":"","img":"https://img.sofascore.com/api/v1/player/900003/image"},{"img":"https://img.sofascore.com/api/v1/player/787498/image","id":"p_1789777081126","name":"A. Onana","num":""},{"num":"","name":"Van Hecke","id":"p_1789777091492","img":"https://img.sofascore.com/api/v1/player/962012/image"},{"num":"","id":"p_1789777097695","name":"Darmian","img":"https://img.sofascore.com/api/v1/player/19352/image"},{"img":"https://img.sofascore.com/api/v1/player/942116/image","name":"Greenwood","id":"p_1789777103078","num":""},{"img":"https://img.sofascore.com/api/v1/player/1142588/image","id":"p_1789777113524","name":"P. Barrios","num":""},{"id":"p_1789777120874","img":"https://img.sofascore.com/api/v1/player/111505/image","num":"","name":"Son Heung-min"}],"id":"t6","name":"TANTALEAN","logo":"https://a.espncdn.com/i/teamlogos/soccer/500-dark/86.png","clubKey":"t6"},{"id":"t7","logo":"https://a.espncdn.com/i/teamlogos/soccer/500/359.png","squad":"","name":"THUNDER","players":[{"img":"https://img.sofascore.com/api/v1/player/920546/image","name":"Sanchéz","id":"p_1789775231868","num":""},{"id":"p_1789775238164","img":"https://img.sofascore.com/api/v1/player/227864/image","name":"Romagnoli","num":""},{"img":"https://img.sofascore.com/api/v1/player/151545/image","num":"","name":"Van Dijk","id":"p_1789775247612"},{"img":"https://img.sofascore.com/api/v1/player/997035/image","name":"Balde","id":"p_1789775254757","num":""},{"id":"p_1789775261127","num":"","name":"Carreras","img":"https://img.sofascore.com/api/v1/player/1085081/image"},{"img":"https://img.sofascore.com/api/v1/player/1010231/image","id":"p_1789775267243","num":"","name":"Musiala"},{"num":"","id":"p_1789775272926","name":"Kimmich","img":"https://img.sofascore.com/api/v1/player/259117/image"},{"num":"","id":"p_1789775282335","name":"M. Caicedo","img":"https://img.sofascore.com/api/v1/player/987650/image"},{"num":"","name":"Gyí¶keres","img":"https://img.sofascore.com/api/v1/player/804508/image","id":"p_1789775288010"},{"img":"https://img.sofascore.com/api/v1/player/253367/image","id":"p_1789775296339","name":"D. Berardi","num":""},{"img":"https://img.sofascore.com/api/v1/player/1121923/image","name":"A. Nusa","id":"p_1789775306911","num":""},{"num":"","id":"p_1789777233220","name":"Marco Bizot","img":"https://img.sofascore.com/api/v1/player/100390/image"},{"id":"p_1789777238765","img":"https://img.sofascore.com/api/v1/player/158243/image","name":"Tagliafico","num":""},{"num":"","id":"p_1789777245156","name":"Hjulmand","img":"https://img.sofascore.com/api/v1/player/859917/image"},{"id":"p_1789777253989","num":"","name":"H. Lozano","img":"https://img.sofascore.com/api/v1/player/385320/image"},{"img":"https://img.sofascore.com/api/v1/player/325121/image","name":"Haraslín","id":"p_1789777260015","num":""},{"name":"A. Dreyer","num":"","img":"https://img.sofascore.com/api/v1/player/809280/image","id":"p_1789777267636"}],"clubKey":"t7"},{"name":"YERON","logo":"https://a.espncdn.com/i/teamlogos/soccer/500/160.png","players":[{"num":"","id":"p_1789775412094","img":"https://img.sofascore.com/api/v1/player/37096/image","name":"Gulácsi"},{"num":"","name":"De Vrij","img":"https://img.sofascore.com/api/v1/player/91046/image","id":"p_1789775420557"},{"num":"","img":"https://img.sofascore.com/api/v1/player/149380/image","name":"H. Maguire","id":"p_1789775428209"},{"num":"","id":"p_1789775438389","name":"Matty Cash","img":"https://img.sofascore.com/api/v1/player/833956/image"},{"num":"","img":"https://img.sofascore.com/api/v1/player/352370/image","name":"L. Hernández","id":"p_1789775447231"},{"img":"https://img.sofascore.com/api/v1/player/547410/image","name":"í˜degaard","id":"p_1789775453826","num":""},{"id":"p_1789775462666","img":"https://img.sofascore.com/api/v1/player/1019322/image","name":"F. Wirtz","num":""},{"id":"p_1789775470223","name":"L. Messi","img":"https://img.sofascore.com/api/v1/player/12994/image","num":""},{"id":"p_1789775480517","img":"https://img.sofascore.com/api/v1/player/823984/image","num":"","name":"Lautaro Martinez"},{"num":"","name":"Rashford","img":"https://img.sofascore.com/api/v1/player/814590/image","id":"p_1789775487303"},{"img":"https://img.sofascore.com/api/v1/player/233288/image","id":"p_1789775494837","name":"R. Gauld","num":""},{"img":"https://img.sofascore.com/api/v1/player/599114/image","num":"","name":"Jean Butez","id":"p_1789777320856"},{"img":"https://img.sofascore.com/api/v1/player/859999/image","id":"p_1789777328229","name":"Licha Martínez","num":""},{"num":"","id":"p_1789777334758","name":"Henrichs","img":"https://img.sofascore.com/api/v1/player/319857/image"},{"img":"https://img.sofascore.com/api/v1/player/136710/image","name":"M. Kovačić","id":"p_1789777342145","num":""},{"num":"","name":"M. Retegui","id":"p_1789777350005","img":"https://img.sofascore.com/api/v1/player/914501/image"},{"num":"","id":"p_1789777356393","name":"Sí¸rloth","img":"https://img.sofascore.com/api/v1/player/309078/image"}],"id":"t8","squad":"","clubKey":"t8"},{"players":[{"id":"p_1789775584651","num":"","name":"Falcone","img":"https://img.sofascore.com/api/v1/player/256667/image"},{"id":"p_1789775592282","img":"https://img.sofascore.com/api/v1/player/136924/image","name":"Willi Orbán","num":""},{"num":"","img":"https://img.sofascore.com/api/v1/player/173883/image","name":"I. Martínez","id":"p_1789775601169"},{"id":"p_1789775611378","name":"A. Rrahmani","num":"","img":"https://img.sofascore.com/api/v1/player/332155/image"},{"num":"","name":"Eric García","img":"https://img.sofascore.com/api/v1/player/876214/image","id":"p_1789775621551"},{"id":"p_1789775627460","img":"https://img.sofascore.com/api/v1/player/966837/image","num":"","name":"Zubimendi"},{"num":"","img":"https://img.sofascore.com/api/v1/player/795222/image","name":"F. De Jong","id":"p_1789775636385"},{"name":"G. Xhaka","num":"","id":"p_1789775646388","img":"https://img.sofascore.com/api/v1/player/117777/image"},{"img":"https://img.sofascore.com/api/v1/player/791702/image","name":"Thuram","id":"p_1789775654531","num":""},{"num":"","name":"A. Gordon","img":"https://img.sofascore.com/api/v1/player/914902/image","id":"p_1789775662456"},{"img":"https://img.sofascore.com/api/v1/player/850993/image","id":"p_1789775669385","name":"D. Neres","num":""},{"num":"","img":"https://img.sofascore.com/api/v1/player/953414/image","name":"Tzolakis","id":"p_1789777421967"},{"img":"https://img.sofascore.com/api/v1/player/996911/image","num":"","name":"Levi Colwill","id":"p_1789777429339"},{"name":"J. Chabot","num":"","img":"https://img.sofascore.com/api/v1/player/863271/image","id":"p_1789777439619"},{"num":"","id":"p_1789777446058","name":"Isco","img":"https://img.sofascore.com/api/v1/player/103417/image"},{"name":"F. Torres","num":"","id":"p_1789777453788","img":"https://img.sofascore.com/api/v1/player/855833/image"},{"num":"","id":"p_1789777460511","name":"Guessand","img":"https://img.sofascore.com/api/v1/player/930245/image"}],"squad":"","name":"ZHECARED","logo":"https://a.espncdn.com/combiner/i?img=/i/teamlogos/soccer/500/83.png","id":"t9","clubKey":"t9"}],"id":"liga-1790466695862-6nujod","matchdayMvps":{"1":null,"4":"p_1789774920173","8":null,"11":"p_1789775480517","13":"p_1789775480517"},"transfers":[],"createdAt":"2026-09-26T23:51:35.862Z","matches":[{"formationAway":"4-3-3","homeId":"t2","homeGoals":1,"round":1,"awayId":"t3","mvp":"p_1789775845294","formationHome":"4-5-1","id":"m1","lineupHome":[{"id":"p_1789758556104","pos":"POR","rating":"8.5","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-20,"offsetY":-1},{"id":"p_1789758567289","pos":"LI","rating":"7.3","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-31,"offsetY":-5},{"id":"p_1789758579203","pos":"DEF","rating":"6.0","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-61,"offsetY":-5},{"id":"p_1789775839120","pos":"DEF","rating":"6.0","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-62,"offsetY":-5},{"id":"p_1789758637752","pos":"LD","rating":"7.4","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-29,"offsetY":-4},{"id":"p_1789758646366","pos":"MI","rating":"7.5","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":27,"offsetY":-8},{"id":"p_1789758655992","pos":"MC","rating":"6.8","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-8,"offsetY":7},{"id":"p_1789758676351","pos":"MCD","rating":"6.7","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-92,"offsetY":2},{"id":"p_1789775845294","pos":"MC","rating":"8.0","minute":"","subOut":"","goals":"1","assists":"","yellows":"","reds":"","offsetX":-13,"offsetY":-3},{"id":"p_1789758622148","pos":"MD","rating":"7.4","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":39,"offsetY":-11},{"id":"p_1789758716065","pos":"DC","rating":"7.0","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":10,"offsetY":-3},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":""},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":""},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":""},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":""},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":""},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":""}],"lineupAway":[{"id":"p_1789774078106","pos":"POR","rating":"6.2","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":23,"offsetY":-2},{"id":"p_1789774113394","pos":"LD","rating":"7.2","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":9,"offsetY":1},{"id":"p_1789774095752","pos":"DEF","rating":"6.9","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":68,"offsetY":-7},{"id":"p_1789774085024","pos":"DEF","rating":"6.8","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":67,"offsetY":9},{"id":"p_1789775962891","pos":"LI","rating":"7.2","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":15,"offsetY":10},{"id":"p_1789774120097","pos":"MC","rating":"5.5","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":15,"offsetY":54},{"id":"p_1789774132131","pos":"MC","rating":"5.7","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":11,"offsetY":51},{"id":"p_1789774126201","pos":"MCO","rating":"5.8","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-64,"offsetY":-105},{"id":"p_1789774164647","pos":"ED","rating":"7.4","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":4,"offsetY":-34},{"id":"p_1789774140350","pos":"DC","rating":"7.0","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-22,"offsetY":3},{"id":"p_1789774172060","pos":"EI","rating":"7.3","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":37},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":""},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":""},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":""},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":""},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":""},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":""}],"awayGoals":0},{"formationHome":"4-3-3","awayGoals":null,"round":1,"formationAway":"4-3-3","id":"m2","lineupHome":[{"reds":"","goals":"","yellows":"","pos":"0","offsetX":0,"minute":"","assists":"","id":"","offsetY":0,"subOut":"","rating":""},{"assists":"","minute":"","pos":"0","offsetY":0,"goals":"","rating":"","subOut":"","offsetX":0,"yellows":"","id":"","reds":""},{"offsetY":0,"reds":"","subOut":"","rating":"","assists":"","offsetX":0,"minute":"","id":"","goals":"","pos":"0","yellows":""},{"pos":"0","yellows":"","rating":"","offsetX":0,"subOut":"","goals":"","reds":"","offsetY":0,"minute":"","id":"","assists":""},{"reds":"","goals":"","yellows":"","pos":"0","minute":"","offsetX":0,"id":"","assists":"","subOut":"","offsetY":0,"rating":""},{"yellows":"","id":"","minute":"","reds":"","goals":"","subOut":"","rating":"","assists":"","offsetY":0,"pos":"0","offsetX":0},{"offsetX":0,"id":"","assists":"","goals":"","offsetY":0,"minute":"","reds":"","subOut":"","yellows":"","rating":"","pos":"0"},{"pos":"0","yellows":"","goals":"","id":"","minute":"","offsetX":0,"assists":"","reds":"","rating":"","subOut":"","offsetY":0},{"goals":"","pos":"0","offsetX":0,"reds":"","assists":"","offsetY":0,"minute":"","id":"","yellows":"","rating":"","subOut":""},{"id":"","reds":"","pos":"0","yellows":"","offsetX":0,"goals":"","rating":"","subOut":"","offsetY":0,"assists":"","minute":""},{"reds":"","offsetY":0,"subOut":"","assists":"","rating":"","offsetX":0,"minute":"","id":"","goals":"","pos":"0","yellows":""},{"pos":"0","offsetX":0,"goals":"","assists":"","offsetY":0,"minute":"","yellows":"","rating":"","reds":"","subOut":"","id":""},{"id":"","offsetX":0,"assists":"","goals":"","offsetY":0,"pos":"0","minute":"","yellows":"","rating":"","subOut":"","reds":""},{"goals":"","pos":"0","yellows":"","minute":"","reds":"","rating":"","subOut":"","assists":"","offsetY":0,"offsetX":0,"id":""},{"goals":"","pos":"0","reds":"","yellows":"","offsetX":0,"minute":"","id":"","assists":"","rating":"","offsetY":0,"subOut":""},{"pos":"0","goals":"","yellows":"","reds":"","offsetX":0,"minute":"","assists":"","rating":"","offsetY":0,"id":"","subOut":""},{"rating":"","subOut":"","offsetY":0,"assists":"","id":"","offsetX":0,"minute":"","pos":"0","yellows":"","goals":"","reds":""}],"homeId":"t6","homeGoals":null,"lineupAway":[{"yellows":"","goals":"","minute":"","reds":"","pos":"0","offsetX":0,"assists":"","subOut":"","id":"","rating":"","offsetY":0},{"id":"","offsetX":0,"offsetY":0,"assists":"","subOut":"","rating":"","reds":"","minute":"","yellows":"","pos":"0","goals":""},{"yellows":"","goals":"","id":"","minute":"","reds":"","offsetX":0,"subOut":"","pos":"0","assists":"","rating":"","offsetY":0},{"reds":"","subOut":"","yellows":"","rating":"","minute":"","offsetY":0,"goals":"","pos":"0","assists":"","id":"","offsetX":0},{"pos":"0","goals":"","yellows":"","minute":"","reds":"","rating":"","subOut":"","assists":"","offsetY":0,"id":"","offsetX":0},{"offsetY":0,"rating":"","subOut":"","id":"","assists":"","offsetX":0,"reds":"","pos":"0","minute":"","goals":"","yellows":""},{"pos":"0","yellows":"","rating":"","subOut":"","offsetX":0,"goals":"","id":"","reds":"","minute":"","offsetY":0,"assists":""},{"assists":"","pos":"0","minute":"","offsetY":0,"rating":"","goals":"","subOut":"","offsetX":0,"yellows":"","id":"","reds":""},{"yellows":"","goals":"","id":"","minute":"","reds":"","pos":"0","offsetX":0,"subOut":"","assists":"","rating":"","offsetY":0},{"yellows":"","goals":"","id":"","minute":"","offsetX":0,"reds":"","assists":"","pos":"0","subOut":"","rating":"","offsetY":0},{"goals":"","pos":"0","offsetX":0,"assists":"","reds":"","offsetY":0,"minute":"","id":"","yellows":"","rating":"","subOut":""},{"offsetX":0,"id":"","offsetY":0,"assists":"","pos":"0","rating":"","subOut":"","minute":"","goals":"","yellows":"","reds":""},{"pos":"0","rating":"","subOut":"","yellows":"","reds":"","minute":"","offsetY":0,"goals":"","assists":"","offsetX":0,"id":""},{"reds":"","yellows":"","offsetX":0,"id":"","subOut":"","goals":"","pos":"0","rating":"","offsetY":0,"minute":"","assists":""},{"rating":"","id":"","yellows":"","subOut":"","reds":"","pos":"0","minute":"","offsetY":0,"goals":"","assists":"","offsetX":0},{"subOut":"","rating":"","offsetY":0,"assists":"","id":"","minute":"","offsetX":0,"yellows":"","reds":"","pos":"0","goals":""},{"goals":"","pos":"0","yellows":"","minute":"","reds":"","rating":"","subOut":"","assists":"","offsetY":0,"offsetX":0,"id":""}],"awayId":"t7"},{"formationHome":"4-3-3","homeGoals":null,"round":1,"id":"m3","homeId":"t8","mvp":null,"lineupAway":[{"reds":"","subOut":"","yellows":"","rating":"","minute":"","offsetY":0,"pos":"0","goals":"","assists":"","offsetX":0,"id":""},{"offsetY":0,"rating":"","subOut":"","assists":"","id":"","offsetX":0,"pos":"0","reds":"","minute":"","goals":"","yellows":""},{"goals":"","reds":"","id":"","yellows":"","minute":"","offsetX":0,"assists":"","pos":"0","offsetY":0,"subOut":"","rating":""},{"id":"","yellows":"","pos":"0","rating":"","subOut":"","offsetX":0,"minute":"","goals":"","offsetY":0,"reds":"","assists":""},{"goals":"","offsetX":0,"id":"","pos":"0","assists":"","offsetY":0,"reds":"","minute":"","yellows":"","rating":"","subOut":""},{"offsetY":0,"subOut":"","reds":"","id":"","rating":"","assists":"","offsetX":0,"minute":"","yellows":"","goals":"","pos":"0"},{"reds":"","offsetX":0,"goals":"","assists":"","offsetY":0,"pos":"0","minute":"","yellows":"","id":"","subOut":"","rating":""},{"yellows":"","minute":"","id":"","rating":"","subOut":"","goals":"","pos":"0","assists":"","offsetY":0,"reds":"","offsetX":0},{"offsetY":0,"rating":"","subOut":"","assists":"","offsetX":0,"id":"","pos":"0","minute":"","reds":"","goals":"","yellows":""},{"offsetX":0,"id":"","reds":"","offsetY":0,"assists":"","subOut":"","goals":"","rating":"","minute":"","pos":"0","yellows":""},{"pos":"0","offsetY":0,"rating":"","assists":"","subOut":"","offsetX":0,"reds":"","minute":"","goals":"","yellows":"","id":""},{"rating":"","yellows":"","subOut":"","pos":"0","id":"","reds":"","minute":"","offsetY":0,"goals":"","assists":"","offsetX":0},{"yellows":"","minute":"","rating":"","subOut":"","pos":"0","goals":"","id":"","assists":"","offsetY":0,"offsetX":0,"reds":""},{"offsetY":0,"id":"","rating":"","assists":"","subOut":"","offsetX":0,"reds":"","pos":"0","minute":"","goals":"","yellows":""},{"goals":"","pos":"0","reds":"","yellows":"","offsetX":0,"minute":"","assists":"","offsetY":0,"rating":"","id":"","subOut":""},{"offsetX":0,"assists":"","goals":"","offsetY":0,"minute":"","reds":"","pos":"0","id":"","subOut":"","yellows":"","rating":""},{"offsetX":0,"pos":"0","reds":"","offsetY":0,"assists":"","goals":"","rating":"","id":"","subOut":"","yellows":"","minute":""}],"formationAway":"4-3-3","awayGoals":null,"awayId":"t4","lineupHome":[{"reds":"","yellows":"","id":"","offsetX":0,"subOut":"","rating":"","goals":"","pos":"0","offsetY":0,"minute":"","assists":""},{"offsetX":0,"id":"","offsetY":0,"pos":"0","assists":"","rating":"","subOut":"","goals":"","minute":"","reds":"","yellows":""},{"rating":"","id":"","subOut":"","yellows":"","pos":"0","reds":"","minute":"","offsetY":0,"goals":"","assists":"","offsetX":0},{"assists":"","minute":"","offsetY":0,"pos":"0","goals":"","rating":"","subOut":"","offsetX":0,"yellows":"","id":"","reds":""},{"pos":"0","reds":"","yellows":"","goals":"","offsetX":0,"rating":"","subOut":"","offsetY":0,"id":"","assists":"","minute":""},{"pos":"0","yellows":"","id":"","rating":"","subOut":"","offsetX":0,"minute":"","offsetY":0,"goals":"","assists":"","reds":""},{"goals":"","assists":"","offsetY":0,"pos":"0","minute":"","reds":"","offsetX":0,"rating":"","subOut":"","yellows":"","id":""},{"subOut":"","offsetY":0,"rating":"","assists":"","minute":"","offsetX":0,"pos":"0","reds":"","yellows":"","goals":"","id":""},{"yellows":"","goals":"","reds":"","minute":"","id":"","pos":"0","offsetX":0,"assists":"","subOut":"","rating":"","offsetY":0},{"offsetY":0,"subOut":"","reds":"","assists":"","id":"","rating":"","offsetX":0,"minute":"","yellows":"","goals":"","pos":"0"},{"yellows":"","id":"","minute":"","subOut":"","rating":"","goals":"","assists":"","reds":"","offsetY":0,"pos":"0","offsetX":0},{"pos":"0","goals":"","assists":"","offsetY":0,"minute":"","reds":"","rating":"","offsetX":0,"subOut":"","yellows":"","id":""},{"assists":"","minute":"","offsetY":0,"subOut":"","rating":"","goals":"","offsetX":0,"yellows":"","reds":"","pos":"0","id":""},{"reds":"","subOut":"","yellows":"","rating":"","minute":"","offsetY":0,"pos":"0","goals":"","assists":"","id":"","offsetX":0},{"subOut":"","rating":"","yellows":"","minute":"","pos":"0","reds":"","offsetY":0,"assists":"","offsetX":0,"goals":"","id":""},{"offsetY":0,"rating":"","pos":"0","subOut":"","assists":"","reds":"","offsetX":0,"minute":"","goals":"","id":"","yellows":""},{"id":"","yellows":"","goals":"","minute":"","reds":"","offsetX":0,"subOut":"","assists":"","rating":"","pos":"0","offsetY":0}]},{"homeId":"t9","lineupHome":[{"id":"p_1789775584651","pos":"POR","rating":"5.9","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-22,"offsetY":0},{"id":"p_1789775601169","pos":"LI","rating":"7.4","minute":"","subOut":"","goals":"","assists":"1","yellows":"","reds":"","offsetX":-39,"offsetY":-7},{"id":"p_1789775592282","pos":"DEF","rating":"7.3","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-87,"offsetY":-10},{"id":"p_1789775611378","pos":"DEF","rating":"7.0","minute":"","subOut":"","goals":"","assists":"","yellows":"1","reds":"","offsetX":-81,"offsetY":-7},{"id":"p_1789775621551","pos":"LD","rating":"6.5","minute":"","subOut":"","goals":"","assists":"","yellows":"1","reds":"","offsetX":-43,"offsetY":6},{"id":"p_1789775646388","pos":"MC","rating":"7.1","minute":"","subOut":"","goals":"","assists":"1","yellows":"","reds":"","offsetX":-47,"offsetY":46},{"id":"p_1789775627460","pos":"MCO","rating":"8.4","minute":"","subOut":"","goals":"1","assists":"1","yellows":"","reds":"","offsetX":25,"offsetY":1},{"id":"p_1789775636385","pos":"MC","rating":"7.7","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-48,"offsetY":-38},{"id":"p_1789775662456","pos":"EI","rating":"6.9","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-5,"offsetY":-27},{"id":"p_1789775654531","pos":"DC","rating":"9.1","minute":"","subOut":"","goals":"2","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"p_1789775669385","pos":"ED","rating":"6.2","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-3,"offsetY":31},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0}],"round":1,"awayGoals":2,"formationAway":"4-3-3","awayId":"t5","lineupAway":[{"id":"p_1789774845324","pos":"POR","rating":"5.5","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":21,"offsetY":5},{"id":"p_1789774872895","pos":"LD","rating":"6.2","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":1,"offsetY":-3},{"id":"p_1789774855109","pos":"DEF","rating":"7.1","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":55,"offsetY":-4},{"id":"p_1789774864561","pos":"DEF","rating":"7.2","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":59,"offsetY":2},{"id":"p_1789774879200","pos":"LI","rating":"6.7","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":9,"offsetY":13},{"id":"p_1789774897178","pos":"MC","rating":"6.0","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":35,"offsetY":52},{"id":"p_1789774903802","pos":"MCO","rating":"6.3","minute":"","subOut":"","goals":"","assists":"1","yellows":"","reds":"","offsetX":-37,"offsetY":5},{"id":"p_1789776991799","pos":"MC","rating":"6.1","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":39,"offsetY":-41},{"id":"p_1789774890194","pos":"ED","rating":"5.9","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":1,"offsetY":-26},{"id":"p_1789774920173","pos":"DC","rating":"8.1","minute":"","subOut":"","goals":"2","assists":"","yellows":"","reds":"","offsetX":-14,"offsetY":-4},{"id":"p_1789774926829","pos":"EI","rating":"6.8","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":1,"offsetY":29},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0}],"homeGoals":3,"id":"m4","mvp":"p_1789775654531","formationHome":"4-3-3"},{"formationAway":"4-3-3","mvp":"p_1789773794611","round":2,"id":"m5","awayGoals":4,"lineupAway":[{"id":"p_1789773699848","pos":"POR","rating":"6.0","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":9,"offsetY":-4},{"id":"p_1789773765743","pos":"LD","rating":"6.1","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":8,"offsetY":-9},{"id":"p_1789773724813","pos":"DEF","rating":"7.5","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":34,"offsetY":2},{"id":"p_1789773733507","pos":"DEF","rating":"7.2","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":32,"offsetY":3},{"id":"p_1789773755947","pos":"LI","rating":"7.0","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":7,"offsetY":20},{"id":"p_1789773779792","pos":"MC","rating":"7.5","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":29,"offsetY":40},{"id":"p_1789773772738","pos":"MCO","rating":"7.8","minute":"","subOut":"","goals":"","assists":"2","yellows":"1","reds":"","offsetX":-16,"offsetY":-4},{"id":"p_1789773786885","pos":"MC","rating":"7.6","minute":"","subOut":"","goals":"1","assists":"","yellows":"","reds":"","offsetX":29,"offsetY":-42},{"id":"p_1789773741881","pos":"ED","rating":"7.2","minute":"","subOut":"","goals":"1","assists":"","yellows":"","reds":"","offsetX":7,"offsetY":-22},{"id":"p_1789773794611","pos":"DC","rating":"9.1","minute":"","subOut":"","goals":"2","assists":"1","yellows":"","reds":"","offsetX":1,"offsetY":-3},{"id":"p_1789773801135","pos":"EI","rating":"6.7","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":3,"offsetY":22},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0}],"formationHome":"4-5-1","homeId":"t7","homeGoals":2,"lineupHome":[{"id":"p_1789775231868","pos":"POR","rating":"6.0","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"p_1789775254757","pos":"LI","rating":"6.3","minute":"","subOut":"","goals":"","assists":"","yellows":"1","reds":"","offsetX":-14,"offsetY":-5},{"id":"p_1789775238164","pos":"DEF","rating":"6.0","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-31,"offsetY":-2},{"id":"p_1789775247612","pos":"DEF","rating":"7.0","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-34,"offsetY":5},{"id":"p_1789775272926","pos":"LD","rating":"6.3","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"p_1789775306911","pos":"MI","rating":"7.0","minute":"","subOut":"","goals":"1","assists":"","yellows":"","reds":"","offsetX":25,"offsetY":4},{"id":"p_1789775282335","pos":"MCD","rating":"6.4","minute":"","subOut":"","goals":"","assists":"","yellows":"1","reds":"","offsetX":-30,"offsetY":12},{"id":"p_1789775267243","pos":"MCO","rating":"7.2","minute":"","subOut":"","goals":"","assists":"2","yellows":"","reds":"","offsetX":40,"offsetY":-5},{"id":"p_1789777245156","pos":"MCD","rating":"7.5","minute":"","subOut":"","goals":"","assists":"","yellows":"1","reds":"","offsetX":-34,"offsetY":-22},{"id":"p_1789775296339","pos":"MD","rating":"6.4","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":13,"offsetY":-7},{"id":"p_1789775288010","pos":"DC","rating":"6.9","minute":"","subOut":"","goals":"1","assists":"","yellows":"","reds":"","offsetX":4,"offsetY":2},{"id":"p_1789775261127","pos":"0","rating":"6.8","minute":"65","subOut":"Balde","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0}],"awayId":"t1"},{"round":2,"awayId":"t2","id":"m6","homeId":"t4","awayGoals":null,"homeGoals":null},{"formationHome":"4-3-3","awayGoals":3,"round":2,"id":"m7","lineupHome":[{"id":"p_1789774845324","pos":"POR","rating":"4.0","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-17,"offsetY":1},{"id":"p_1789774879200","pos":"LI","rating":"5.6","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":5,"offsetY":-3},{"id":"p_1789774855109","pos":"DEF","rating":"6.0","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-35,"offsetY":3},{"id":"p_1789774864561","pos":"DEF","rating":"7.0","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-31,"offsetY":1},{"id":"p_1789774872895","pos":"LD","rating":"6.7","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"p_1789774897178","pos":"MC","rating":"7.3","minute":"","subOut":"","goals":"","assists":"1","yellows":"","reds":"","offsetX":-8,"offsetY":33},{"id":"p_1789774903802","pos":"MCO","rating":"6.5","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":42,"offsetY":4},{"id":"p_1789776991799","pos":"MC","rating":"6.3","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-12,"offsetY":-44},{"id":"p_1789774926829","pos":"EI","rating":"5.5","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-1,"offsetY":-21},{"id":"p_1789774920173","pos":"DC","rating":"6.9","minute":"","subOut":"","goals":"1","assists":"","yellows":"","reds":"","offsetX":13,"offsetY":4},{"id":"p_1789774890194","pos":"ED","rating":"6.6","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-2,"offsetY":24},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0}],"lineupAway":[{"id":"p_1789775018408","pos":"POR","rating":"6.0","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":17,"offsetY":5},{"id":"p_1789775059509","pos":"LD","rating":"6.3","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":15,"offsetY":-7},{"id":"p_1789775039411","pos":"DEF","rating":"7.6","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":43,"offsetY":2},{"id":"p_1789775048962","pos":"DEF","rating":"6.0","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":43,"offsetY":4},{"id":"p_1789775066982","pos":"LI","rating":"8.0","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":13,"offsetY":14},{"id":"p_1789775107003","pos":"MD","rating":"6.0","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-7,"offsetY":15},{"id":"p_1789775025113","pos":"MCD","rating":"5.9","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":71,"offsetY":17},{"id":"p_1789775078995","pos":"MCO","rating":"7.8","minute":"","subOut":"","goals":"1","assists":"1","yellows":"","reds":"","offsetX":-29,"offsetY":-4},{"id":"p_1789775073065","pos":"MCD","rating":"6.9","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":65,"offsetY":-25},{"id":"p_1789775087509","pos":"MI","rating":"7.7","minute":"","subOut":"","goals":"","assists":"1","yellows":"","reds":"","offsetX":-3,"offsetY":-21},{"id":"p_1789775096290","pos":"DC","rating":"6.9","minute":"","subOut":"","goals":"","assists":"1","yellows":"","reds":"","offsetX":-11,"offsetY":5},{"id":"p_1789777103078","pos":"0","rating":"9.1","minute":"15","subOut":"De Frutos","goals":"2","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"p_1789777113524","pos":"0","rating":"6.6","minute":"15","subOut":"Emre Can","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0}],"homeId":"t5","homeGoals":1,"mvp":"p_1789777103078","formationAway":"4-2-3-1","awayId":"t6"},{"homeId":"t9","round":2,"homeGoals":0,"formationAway":"4-3-3","mvp":"p_1789775480517","awayId":"t8","id":"m8","lineupAway":[{"id":"p_1789775412094","pos":"POR","rating":"7.5","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":16,"offsetY":2},{"id":"p_1789775438389","pos":"LD","rating":"6.5","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":-11},{"id":"p_1789777328229","pos":"DEF","rating":"7.3","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":54,"offsetY":-6},{"id":"p_1789775420557","pos":"DEF","rating":"7.0","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":58,"offsetY":6},{"id":"p_1789775447231","pos":"LI","rating":"6.7","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":16,"offsetY":14},{"id":"p_1789777342145","pos":"MC","rating":"6.6","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":43,"offsetY":54},{"id":"p_1789775462666","pos":"MCO","rating":"9.7","minute":"","subOut":"","goals":"1","assists":"2","yellows":"","reds":"","offsetX":-39,"offsetY":-3},{"id":"p_1789775453826","pos":"MC","rating":"7.5","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":44,"offsetY":-50},{"id":"p_1789775470223","pos":"ED","rating":"6.5","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-7,"offsetY":-19},{"id":"p_1789775480517","pos":"DC","rating":"10.0","minute":"","subOut":"","goals":"2","assists":"1","yellows":"","reds":"","offsetX":-11,"offsetY":2},{"id":"p_1789775487303","pos":"EI","rating":"7.8","minute":"","subOut":"","goals":"1","assists":"","yellows":"","reds":"","offsetX":-4,"offsetY":36},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0}],"awayGoals":4,"formationHome":"4-5-1","lineupHome":[{"id":"p_1789775584651","pos":"POR","rating":"4.5","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-22,"offsetY":-3},{"id":"p_1789775601169","pos":"LI","rating":"6.5","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-4,"offsetY":-1},{"id":"p_1789775611378","pos":"DEF","rating":"6.2","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-76,"offsetY":-18},{"id":"p_1789775592282","pos":"DEF","rating":"6.8","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-75,"offsetY":6},{"id":"p_1789775621551","pos":"LD","rating":"6.8","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-15,"offsetY":13},{"id":"p_1789775662456","pos":"MI","rating":"6.9","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-4,"offsetY":288},{"id":"p_1789775636385","pos":"MCO","rating":"6.6","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":58,"offsetY":7},{"id":"p_1789775627460","pos":"MC","rating":"6.6","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":57,"offsetY":54},{"id":"p_1789775669385","pos":"MCO","rating":"6.1","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-4,"offsetY":-217},{"id":"p_1789775646388","pos":"MD","rating":"6.0","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-30,"offsetY":-149},{"id":"p_1789775654531","pos":"DC","rating":"6.0","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":25,"offsetY":6},{"id":"p_1789777446058","pos":"0","rating":"5.4","minute":"45","subOut":"Zubimendi","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"p_1789777453788","pos":"0","rating":"7.0","minute":"45","subOut":"D. Neres","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0}]},{"id":"m9","homeGoals":null,"lineupAway":[{"goals":"","assists":"","offsetY":0,"id":"","minute":"","pos":"0","reds":"","rating":"","offsetX":0,"subOut":"","yellows":""},{"id":"","yellows":"","subOut":"","offsetX":0,"rating":"","reds":"","minute":"","offsetY":0,"assists":"","goals":"","pos":"0"},{"subOut":"","id":"","rating":"","offsetY":0,"assists":"","minute":"","offsetX":0,"yellows":"","reds":"","goals":"","pos":"0"},{"id":"","pos":"0","yellows":"","reds":"","offsetX":0,"goals":"","rating":"","subOut":"","offsetY":0,"minute":"","assists":""},{"rating":"","pos":"0","subOut":"","yellows":"","reds":"","minute":"","goals":"","offsetY":0,"id":"","assists":"","offsetX":0},{"reds":"","yellows":"","goals":"","minute":"","subOut":"","rating":"","pos":"0","assists":"","offsetY":0,"id":"","offsetX":0},{"subOut":"","rating":"","yellows":"","minute":"","reds":"","offsetY":0,"id":"","pos":"0","assists":"","offsetX":0,"goals":""},{"goals":"","pos":"0","yellows":"","minute":"","reds":"","rating":"","subOut":"","assists":"","offsetY":0,"offsetX":0,"id":""},{"rating":"","subOut":"","yellows":"","id":"","reds":"","pos":"0","minute":"","offsetY":0,"goals":"","assists":"","offsetX":0},{"yellows":"","goals":"","reds":"","minute":"","pos":"0","id":"","offsetX":0,"assists":"","subOut":"","rating":"","offsetY":0},{"rating":"","pos":"0","subOut":"","yellows":"","reds":"","minute":"","offsetY":0,"goals":"","id":"","assists":"","offsetX":0},{"goals":"","id":"","yellows":"","pos":"0","reds":"","offsetX":0,"minute":"","assists":"","rating":"","offsetY":0,"subOut":""},{"assists":"","minute":"","id":"","offsetY":0,"rating":"","goals":"","subOut":"","pos":"0","offsetX":0,"yellows":"","reds":""},{"id":"","reds":"","goals":"","yellows":"","offsetX":0,"minute":"","assists":"","offsetY":0,"subOut":"","rating":"","pos":"0"},{"id":"","reds":"","yellows":"","offsetX":0,"subOut":"","rating":"","goals":"","offsetY":0,"minute":"","pos":"0","assists":""},{"id":"","offsetX":0,"assists":"","goals":"","offsetY":0,"minute":"","reds":"","yellows":"","subOut":"","rating":"","pos":"0"},{"offsetX":0,"pos":"0","reds":"","offsetY":0,"assists":"","id":"","goals":"","rating":"","subOut":"","minute":"","yellows":""}],"lineupHome":[{"offsetX":0,"id":"","reds":"","offsetY":0,"assists":"","subOut":"","goals":"","rating":"","minute":"","pos":"0","yellows":""},{"offsetX":0,"reds":"","offsetY":0,"id":"","assists":"","subOut":"","goals":"","rating":"","pos":"0","minute":"","yellows":""},{"reds":"","yellows":"","offsetX":0,"id":"","goals":"","subOut":"","rating":"","pos":"0","offsetY":0,"minute":"","assists":""},{"reds":"","goals":"","offsetX":0,"assists":"","offsetY":0,"pos":"0","minute":"","id":"","yellows":"","subOut":"","rating":""},{"offsetX":0,"id":"","reds":"","offsetY":0,"assists":"","subOut":"","rating":"","goals":"","minute":"","yellows":"","pos":"0"},{"id":"","offsetX":0,"assists":"","goals":"","pos":"0","offsetY":0,"minute":"","yellows":"","rating":"","subOut":"","reds":""},{"pos":"0","yellows":"","rating":"","offsetX":0,"subOut":"","goals":"","minute":"","reds":"","offsetY":0,"assists":"","id":""},{"yellows":"","minute":"","subOut":"","rating":"","goals":"","assists":"","reds":"","pos":"0","id":"","offsetY":0,"offsetX":0},{"reds":"","subOut":"","rating":"","yellows":"","minute":"","offsetY":0,"pos":"0","goals":"","assists":"","offsetX":0,"id":""},{"yellows":"","subOut":"","pos":"0","rating":"","offsetX":0,"reds":"","minute":"","offsetY":0,"assists":"","goals":"","id":""},{"assists":"","minute":"","offsetY":0,"rating":"","pos":"0","subOut":"","goals":"","offsetX":0,"id":"","yellows":"","reds":""},{"rating":"","subOut":"","pos":"0","yellows":"","minute":"","offsetY":0,"id":"","assists":"","reds":"","goals":"","offsetX":0},{"yellows":"","minute":"","id":"","rating":"","goals":"","subOut":"","pos":"0","assists":"","offsetY":0,"reds":"","offsetX":0},{"yellows":"","pos":"0","minute":"","rating":"","goals":"","subOut":"","assists":"","offsetY":0,"reds":"","id":"","offsetX":0},{"pos":"0","offsetX":0,"goals":"","assists":"","offsetY":0,"minute":"","id":"","yellows":"","rating":"","reds":"","subOut":""},{"goals":"","pos":"0","assists":"","offsetY":0,"minute":"","reds":"","offsetX":0,"rating":"","subOut":"","yellows":"","id":""},{"assists":"","id":"","reds":"","offsetY":0,"minute":"","goals":"","offsetX":0,"subOut":"","rating":"","yellows":"","pos":"0"}],"formationHome":"4-3-3","awayId":"t4","awayGoals":null,"formationAway":"4-3-3","round":3,"homeId":"t3"},{"homeId":"t1","lineupHome":[{"id":"p_1789773699848","pos":"POR","rating":"4.0","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-16,"offsetY":-3},{"id":"p_1789773755947","pos":"LI","rating":"5.8","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-2,"offsetY":-7},{"id":"p_1789773733507","pos":"DEF","rating":"8.6","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-38,"offsetY":-1},{"id":"p_1789773724813","pos":"DEF","rating":"10.0","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-41,"offsetY":-3},{"id":"p_1789773765743","pos":"LD","rating":"6.5","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-8,"offsetY":7},{"id":"p_1789773779792","pos":"MC","rating":"7.1","minute":"","subOut":"","goals":"","assists":"","yellows":"1","reds":"","offsetX":-17,"offsetY":62},{"id":"p_1789773772738","pos":"MCO","rating":"7.3","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":44,"offsetY":0},{"id":"p_1789773786885","pos":"MC","rating":"7.2","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-19,"offsetY":-57},{"id":"p_1789773801135","pos":"EI","rating":"6.4","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":2,"offsetY":-24},{"id":"p_1789773794611","pos":"DC","rating":"6.6","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":17,"offsetY":5},{"id":"p_1789773741881","pos":"ED","rating":"6.2","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-4,"offsetY":32},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0}],"round":3,"awayId":"t5","lineupAway":[{"id":"p_1789774845324","pos":"POR","rating":"9.6","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":8,"offsetY":4},{"id":"p_1789774872895","pos":"LD","rating":"6.5","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":12,"offsetY":-3},{"id":"p_1789774864561","pos":"DEF","rating":"7.3","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":42,"offsetY":6},{"id":"p_1789774855109","pos":"DEF","rating":"8.9","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":39,"offsetY":11},{"id":"p_1789774879200","pos":"LI","rating":"6.1","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":15,"offsetY":17},{"id":"p_1789774897178","pos":"MC","rating":"7.6","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":27,"offsetY":161},{"id":"p_1789774903802","pos":"MCO","rating":"7.7","minute":"","subOut":"","goals":"","assists":"2","yellows":"","reds":"","offsetX":-33,"offsetY":-1},{"id":"p_1789776991799","pos":"MC","rating":"6.8","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":25,"offsetY":-148},{"id":"p_1789774890194","pos":"ED","rating":"6.5","minute":"","subOut":"","goals":"","assists":"1","yellows":"","reds":"","offsetX":3,"offsetY":-23},{"id":"p_1789774920173","pos":"DC","rating":"10.0","minute":"","subOut":"","goals":"5","assists":"","yellows":"","reds":"","offsetX":-17,"offsetY":-4},{"id":"p_1789776975825","pos":"EI","rating":"7.5","minute":"","subOut":"","goals":"","assists":"2","yellows":"","reds":"","offsetX":1,"offsetY":35},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0}],"formationHome":"4-3-3","awayGoals":5,"id":"m10","formationAway":"4-3-3","homeGoals":0,"mvp":"p_1789774920173"},{"lineupHome":[{"offsetX":-26,"assists":"","id":"p_1789758556104","goals":"","offsetY":0,"minute":"","reds":"","pos":"POR","yellows":"","subOut":"","rating":"5.0"},{"rating":"6.9","offsetY":-9,"subOut":"","assists":"","pos":"LI","minute":"","offsetX":-27,"yellows":"","id":"p_1789758567289","goals":"","reds":""},{"goals":"","id":"p_1789775839120","assists":"","offsetY":-8,"minute":"","offsetX":-79,"rating":"6.8","reds":"","subOut":"","pos":"DEF","yellows":""},{"assists":"","minute":"","offsetY":-2,"reds":"","goals":"","id":"p_1789758579203","offsetX":-76,"subOut":"","rating":"6.6","yellows":"","pos":"DEF"},{"offsetX":-27,"assists":"","goals":"","offsetY":5,"minute":"","id":"p_1789758637752","reds":"","pos":"LD","subOut":"","yellows":"","rating":"6.5"},{"goals":"2","assists":"1","offsetY":1,"minute":"","pos":"MI","id":"p_1789758646366","offsetX":26,"rating":"9.8","reds":"","subOut":"","yellows":""},{"id":"p_1789758655992","offsetX":-22,"offsetY":15,"reds":"","assists":"3","pos":"MC","goals":"1","rating":"10.0","subOut":"","yellows":"","minute":""},{"subOut":"","id":"p_1789758676351","rating":"6.7","yellows":"","minute":"","offsetY":-4,"reds":"","assists":"1","offsetX":-98,"goals":"","pos":"MCD"},{"reds":"","subOut":"","rating":"8.9","yellows":"","minute":"","offsetY":-16,"goals":"1","pos":"MC","id":"p_1789775845294","assists":"","offsetX":-27},{"reds":"","subOut":"","rating":"7.3","yellows":"","minute":"","offsetY":-6,"pos":"MD","goals":"","assists":"","offsetX":33,"id":"p_1789758622148"},{"reds":"","yellows":"","offsetX":18,"pos":"DC","goals":"3","subOut":"","id":"p_1789758716065","rating":"10.0","offsetY":5,"minute":"","assists":"1"},{"pos":"0","offsetY":0,"rating":"","subOut":"","assists":"","offsetX":0,"reds":"","minute":"","goals":"","yellows":"","id":""},{"goals":"","assists":"","offsetY":0,"minute":"","id":"","pos":"0","rating":"","offsetX":0,"subOut":"","reds":"","yellows":""},{"id":"","reds":"","yellows":"","offsetX":0,"subOut":"","rating":"","goals":"","offsetY":0,"pos":"0","minute":"","assists":""},{"pos":"0","yellows":"","goals":"","minute":"","id":"","offsetX":0,"reds":"","assists":"","rating":"","subOut":"","offsetY":0},{"yellows":"","id":"","subOut":"","reds":"","rating":"","offsetX":0,"pos":"0","minute":"","offsetY":0,"assists":"","goals":""},{"yellows":"","minute":"","rating":"","pos":"0","goals":"","subOut":"","id":"","assists":"","offsetY":0,"offsetX":0,"reds":""}],"id":"m11","awayGoals":1,"mvp":"p_1789758655992","awayId":"t9","formationAway":"4-3-3","lineupAway":[{"goals":"","reds":"","id":"p_1789775584651","yellows":"","minute":"","offsetX":14,"pos":"POR","assists":"","offsetY":-2,"subOut":"","rating":"4.0"},{"goals":"","pos":"LD","yellows":"","minute":"","reds":"","rating":"7.2","subOut":"","assists":"","offsetY":-2,"offsetX":13,"id":"p_1789775621551"},{"rating":"7.0","subOut":"","offsetY":3,"pos":"DEF","assists":"","offsetX":56,"minute":"","id":"p_1789775592282","yellows":"","reds":"","goals":""},{"subOut":"","rating":"6.5","yellows":"","id":"p_1789775611378","minute":"","offsetY":2,"assists":"","reds":"","offsetX":57,"pos":"DEF","goals":""},{"id":"p_1789775601169","reds":"","offsetX":26,"goals":"","assists":"","offsetY":14,"minute":"","yellows":"","subOut":"","rating":"6.4","pos":"LI"},{"offsetX":34,"offsetY":52,"assists":"","id":"p_1789775627460","subOut":"","rating":"7.7","reds":"","pos":"MC","minute":"","yellows":"","goals":"1"},{"reds":"","assists":"1","minute":"","offsetY":3,"goals":"","subOut":"","offsetX":-45,"rating":"6.9","yellows":"","id":"p_1789775636385","pos":"MCO"},{"offsetY":-53,"reds":"","subOut":"","id":"p_1789775646388","rating":"6.6","assists":"","offsetX":35,"minute":"","goals":"","yellows":"","pos":"MC"},{"rating":"5.8","id":"p_1789775662456","subOut":"","offsetY":-29,"assists":"","offsetX":-1,"minute":"","pos":"ED","yellows":"","goals":"","reds":""},{"assists":"","minute":"","reds":"","offsetY":4,"goals":"","id":"p_1789775654531","offsetX":-10,"subOut":"","rating":"6.1","yellows":"","pos":"DC"},{"reds":"","goals":"","offsetX":2,"assists":"","offsetY":40,"id":"p_1789775669385","minute":"","pos":"EI","yellows":"","subOut":"","rating":"5.7"},{"rating":"","subOut":"","yellows":"","pos":"0","minute":"","id":"","offsetY":0,"assists":"","reds":"","goals":"","offsetX":0},{"id":"","goals":"","yellows":"","reds":"","pos":"0","offsetX":0,"minute":"","assists":"","offsetY":0,"rating":"","subOut":""},{"minute":"","yellows":"","subOut":"","rating":"","goals":"","assists":"","pos":"0","reds":"","offsetY":0,"id":"","offsetX":0},{"offsetX":0,"pos":"0","id":"","offsetY":0,"assists":"","rating":"","subOut":"","minute":"","goals":"","yellows":"","reds":""},{"offsetX":0,"pos":"0","reds":"","offsetY":0,"assists":"","goals":"","id":"","rating":"","subOut":"","minute":"","yellows":""},{"rating":"","offsetY":0,"subOut":"","pos":"0","assists":"","offsetX":0,"minute":"","id":"","yellows":"","reds":"","goals":""}],"homeId":"t2","homeGoals":7,"formationHome":"4-5-1","round":3},{"lineupHome":[{"yellows":"","minute":"","id":"p_1789775018408","subOut":"","rating":"5.3","goals":"","assists":"","reds":"","offsetY":11,"offsetX":-23,"pos":"POR"},{"subOut":"","rating":"7.0","offsetY":-7,"assists":"","minute":"","offsetX":-29,"id":"p_1789775066982","yellows":"","reds":"","pos":"LI","goals":""},{"id":"p_1789775048962","pos":"DEF","reds":"","yellows":"","offsetX":-75,"goals":"","rating":"7.3","subOut":"","offsetY":-8,"assists":"","minute":""},{"offsetX":-74,"offsetY":1,"assists":"","reds":"","subOut":"","id":"p_1789775039411","rating":"7.2","pos":"DEF","minute":"","yellows":"","goals":""},{"reds":"","assists":"","minute":"","goals":"","offsetY":12,"offsetX":-33,"subOut":"","rating":"6.5","pos":"LD","yellows":"","id":"p_1789775059509"},{"pos":"MI","goals":"","offsetX":7,"assists":"1","reds":"","offsetY":3,"minute":"","yellows":"","rating":"7.4","id":"p_1789775087509","subOut":""},{"goals":"","pos":"MCD","yellows":"","minute":"","reds":"","rating":"6.0","subOut":"","assists":"","offsetY":22,"id":"p_1789775025113","offsetX":-80},{"goals":"2","assists":"","pos":"MCO","offsetY":-10,"minute":"","reds":"","offsetX":72,"rating":"8.4","subOut":"","yellows":"","id":"p_1789775078995"},{"subOut":"","id":"p_1789775073065","offsetY":-24,"rating":"7.2","assists":"","minute":"","offsetX":-85,"reds":"","yellows":"","goals":"","pos":"MCD"},{"offsetY":-2,"id":"p_1789775107003","rating":"6.3","subOut":"","assists":"","offsetX":1,"reds":"","pos":"MD","minute":"","goals":"","yellows":""},{"subOut":"","rating":"6.0","reds":"","yellows":"","id":"p_1789775096290","minute":"","offsetY":2,"assists":"","goals":"","pos":"DC","offsetX":27},{"yellows":"","goals":"","pos":"0","id":"p_1789777120874","minute":"20","offsetX":0,"rating":"7.1","assists":"1","subOut":"C. Ronaldo","reds":"","offsetY":0},{"rating":"7.0","subOut":"De Frutos","yellows":"","id":"p_1789777103078","minute":"20","pos":"0","offsetY":0,"assists":"","offsetX":0,"goals":"","reds":""},{"offsetY":0,"subOut":"P. Barrios","reds":"","rating":"6.0","id":"p_1789777113524","assists":"","offsetX":0,"minute":"20","yellows":"","goals":"","pos":"0"},{"rating":"","subOut":"","yellows":"","pos":"0","reds":"","minute":"","id":"","offsetY":0,"goals":"","assists":"","offsetX":0},{"pos":"0","reds":"","yellows":"","goals":"","offsetX":0,"rating":"","subOut":"","offsetY":0,"id":"","assists":"","minute":""},{"rating":"","id":"","subOut":"","offsetY":0,"assists":"","offsetX":0,"minute":"","pos":"0","yellows":"","goals":"","reds":""}],"homeId":"t6","awayGoals":1,"formationHome":"4-2-3-1","awayId":"t8","round":3,"lineupAway":[{"offsetX":25,"offsetY":-4,"assists":"","subOut":"","rating":"5.2","pos":"POR","reds":"","minute":"","id":"p_1789775412094","goals":"","yellows":""},{"rating":"7.3","subOut":"","yellows":"","id":"p_1789775438389","pos":"LD","reds":"","minute":"","offsetY":-13,"goals":"","assists":"","offsetX":-10},{"yellows":"","minute":"","id":"p_1789777328229","subOut":"","rating":"7.7","goals":"","assists":"","reds":"","offsetY":-11,"pos":"DEF","offsetX":56},{"assists":"","minute":"","offsetY":8,"rating":"7.2","pos":"DEF","goals":"","subOut":"","offsetX":55,"id":"p_1789775420557","yellows":"","reds":""},{"reds":"","goals":"","yellows":"","pos":"LI","offsetX":-3,"minute":"","assists":"","id":"p_1789775447231","offsetY":15,"subOut":"","rating":"6.2"},{"yellows":"","subOut":"","rating":"7.1","offsetX":15,"reds":"","pos":"MC","minute":"","id":"p_1789775453826","offsetY":54,"goals":"","assists":"1"},{"yellows":"","subOut":"","rating":"7.1","reds":"","offsetX":-56,"pos":"MCO","minute":"","id":"p_1789775462666","offsetY":3,"goals":"","assists":""},{"assists":"","reds":"","offsetY":-60,"id":"p_1789777342145","minute":"","goals":"","offsetX":23,"subOut":"","rating":"6.8","yellows":"","pos":"MC"},{"yellows":"","id":"p_1789775470223","goals":"","pos":"ED","minute":"","offsetX":-3,"rating":"6.9","assists":"","subOut":"","offsetY":-26,"reds":""},{"pos":"DC","reds":"","yellows":"","goals":"1","offsetX":-16,"rating":"7.8","subOut":"","offsetY":-1,"assists":"","id":"p_1789775480517","minute":""},{"id":"p_1789775487303","yellows":"","pos":"EI","rating":"5.6","subOut":"","offsetX":-11,"minute":"","offsetY":42,"goals":"","assists":"","reds":""},{"pos":"0","yellows":"","rating":"","offsetX":0,"subOut":"","id":"","reds":"","goals":"","minute":"","offsetY":0,"assists":""},{"offsetY":0,"rating":"","subOut":"","assists":"","pos":"0","reds":"","offsetX":0,"minute":"","id":"","goals":"","yellows":""},{"assists":"","minute":"","id":"","offsetY":0,"rating":"","goals":"","subOut":"","offsetX":0,"pos":"0","yellows":"","reds":""},{"rating":"","subOut":"","yellows":"","pos":"0","minute":"","id":"","offsetY":0,"assists":"","offsetX":0,"goals":"","reds":""},{"id":"","offsetX":0,"assists":"","goals":"","pos":"0","offsetY":0,"minute":"","rating":"","yellows":"","subOut":"","reds":""},{"goals":"","yellows":"","pos":"0","minute":"","reds":"","rating":"","subOut":"","assists":"","offsetY":0,"id":"","offsetX":0}],"formationAway":"4-3-3","id":"m12","homeGoals":2,"mvp":"p_1789775078995"},{"mvp":"p_1789774920173","formationHome":"4-3-3","awayGoals":1,"id":"m13","round":4,"awayId":"t7","lineupHome":[{"id":"p_1789774845324","pos":"POR","rating":"7.3","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-23,"offsetY":3},{"id":"p_1789774879200","pos":"LI","rating":"6.1","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-22,"offsetY":-8},{"id":"p_1789774864561","pos":"DEF","rating":"8.2","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-73,"offsetY":-9},{"id":"p_1789774855109","pos":"DEF","rating":"7.7","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-71,"offsetY":-1},{"id":"p_1789774872895","pos":"LD","rating":"6.9","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-33,"offsetY":4},{"id":"p_1789774897178","pos":"MC","rating":"9.2","minute":"","subOut":"","goals":"1","assists":"","yellows":"","reds":"","offsetX":-52,"offsetY":51},{"id":"p_1789774903802","pos":"MCO","rating":"7.5","minute":"","subOut":"","goals":"","assists":"1","yellows":"","reds":"","offsetX":38,"offsetY":-2},{"id":"p_1789776991799","pos":"MC","rating":"7.0","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-49,"offsetY":-47},{"id":"p_1789774926829","pos":"EI","rating":"6.7","minute":"","subOut":"","goals":"","assists":"1","yellows":"","reds":"","offsetX":-19,"offsetY":-36},{"id":"p_1789774920173","pos":"DC","rating":"10.0","minute":"","subOut":"","goals":"2","assists":"1","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"p_1789774890194","pos":"ED","rating":"8.0","minute":"","subOut":"","goals":"1","assists":"1","yellows":"","reds":"","offsetX":-20,"offsetY":31},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0}],"lineupAway":[{"id":"p_1789775231868","pos":"POR","rating":"4.0","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":19,"offsetY":-2},{"id":"p_1789775272926","pos":"LD","rating":"5.7","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":26,"offsetY":-5},{"id":"p_1789775247612","pos":"DEF","rating":"7.6","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":74,"offsetY":2},{"id":"p_1789775238164","pos":"DEF","rating":"6.5","minute":"","subOut":"","goals":"","assists":"","yellows":"1","reds":"","offsetX":79,"offsetY":5},{"id":"p_1789775254757","pos":"LI","rating":"8.5","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":35,"offsetY":13},{"id":"p_1789775296339","pos":"MD","rating":"7.0","minute":"","subOut":"","goals":"1","assists":"","yellows":"","reds":"","offsetX":18,"offsetY":2},{"id":"p_1789777245156","pos":"MCD","rating":"6.5","minute":"6","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":96,"offsetY":20},{"id":"p_1789775267243","pos":"MCO","rating":"6.6","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-39,"offsetY":-14},{"id":"p_1789775282335","pos":"MCD","rating":"7.0","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":97,"offsetY":-41},{"id":"p_1789775306911","pos":"MI","rating":"6.6","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":19,"offsetY":-13},{"id":"p_1789775288010","pos":"DC","rating":"7.2","minute":"","subOut":"","goals":"","assists":"1","yellows":"","reds":"","offsetX":-9,"offsetY":1},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0}],"homeId":"t5","homeGoals":4,"formationAway":"4-2-3-1"},{"formationHome":"5-4-1","awayId":"t3","lineupHome":[{"id":"p_1789775584651","pos":"POR","rating":"7.8","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-27,"offsetY":4},{"id":"p_1789775611378","pos":"LI","rating":"6.9","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-44,"offsetY":-7},{"id":"p_1789777429339","pos":"DEF","rating":"6.6","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-96,"offsetY":-4},{"id":"p_1789777439619","pos":"DEF","rating":"7.3","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-43,"offsetY":-1},{"id":"p_1789775592282","pos":"DEF","rating":"7.1","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-94,"offsetY":1},{"id":"p_1789775621551","pos":"LD","rating":"6.6","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-45,"offsetY":-8},{"id":"p_1789775669385","pos":"MI","rating":"6.4","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":21,"offsetY":-3},{"id":"p_1789777446058","pos":"MC","rating":"5.5","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-50,"offsetY":0},{"id":"p_1789775636385","pos":"MC","rating":"6.2","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-52,"offsetY":-1},{"id":"p_1789775646388","pos":"MD","rating":"6.5","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":13,"offsetY":15},{"id":"p_1789775654531","pos":"DC","rating":"5.8","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":6,"offsetY":1},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0}],"lineupAway":[{"id":"p_1789774078106","pos":"POR","rating":"5.8","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":23,"offsetY":-8},{"id":"p_1789774113394","pos":"DEF","rating":"5.6","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":64,"offsetY":14},{"id":"p_1789774085024","pos":"DEF","rating":"5.7","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":83,"offsetY":0},{"id":"p_1789774095752","pos":"DEF","rating":"5.6","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":57,"offsetY":1},{"id":"p_1789774105748","pos":"MD","rating":"5.7","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"p_1789774120097","pos":"MC","rating":"6.8","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":71,"offsetY":-9},{"id":"p_1789774132131","pos":"MC","rating":"6.8","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":71,"offsetY":0},{"id":"p_1789774164647","pos":"MI","rating":"5.7","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":3,"offsetY":1},{"id":"p_1789774126201","pos":"ED","rating":"6.0","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-4,"offsetY":-23},{"id":"p_1789774140350","pos":"DC","rating":"6.5","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-17,"offsetY":6},{"id":"p_1789774172060","pos":"EI","rating":"6.0","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-6,"offsetY":20},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0}],"mvp":"p_1789775584651","awayGoals":0,"homeId":"t9","formationAway":"3-4-3","round":4,"id":"m14","homeGoals":0},{"id":"m15","lineupAway":[{"pos":"POR","offsetX":2,"offsetY":0,"assists":"","rating":"4.8","subOut":"","goals":"","reds":"","minute":"","id":"p_1789773699848","yellows":""},{"goals":"","pos":"LD","reds":"","yellows":"","id":"p_1789773765743","offsetX":8,"minute":"","assists":"","rating":"7.0","offsetY":-14,"subOut":""},{"id":"p_1789773724813","offsetX":48,"assists":"","goals":"","offsetY":-4,"minute":"","reds":"","yellows":"","subOut":"","rating":"7.0","pos":"DEF"},{"offsetX":56,"id":"p_1789773733507","offsetY":2,"reds":"","pos":"DEF","assists":"","goals":"","rating":"7.1","subOut":"","yellows":"","minute":""},{"pos":"LI","rating":"6.4","subOut":"","offsetY":13,"assists":"","minute":"","offsetX":12,"yellows":"","goals":"","reds":"","id":"p_1789773755947"},{"subOut":"","rating":"7.3","offsetY":58,"assists":"1","minute":"","offsetX":31,"pos":"MC","reds":"","yellows":"","goals":"","id":"p_1789773786885"},{"goals":"","pos":"MCO","yellows":"1","minute":"","reds":"","rating":"6.6","subOut":"","assists":"1","offsetY":1,"id":"p_1789773772738","offsetX":-45},{"id":"p_1789773779792","reds":"","goals":"","yellows":"","offsetX":33,"minute":"","assists":"","subOut":"","offsetY":-42,"pos":"MC","rating":"7.4"},{"pos":"ED","offsetX":0,"assists":"","goals":"","offsetY":-19,"minute":"","id":"p_1789773741881","yellows":"","reds":"","rating":"6.6","subOut":""},{"goals":"2","reds":"","yellows":"","id":"p_1789773794611","offsetX":-10,"minute":"","pos":"DC","assists":"","subOut":"","offsetY":0,"rating":"9.1"},{"offsetY":31,"reds":"","subOut":"","assists":"","rating":"5.5","offsetX":8,"minute":"","id":"p_1789773801135","goals":"","yellows":"","pos":"EI"},{"goals":"","assists":"","pos":"0","offsetY":0,"minute":"","reds":"","offsetX":0,"rating":"","subOut":"","yellows":"","id":""},{"id":"","reds":"","goals":"","yellows":"","minute":"","offsetX":0,"assists":"","subOut":"","offsetY":0,"pos":"0","rating":""},{"id":"","yellows":"","pos":"0","rating":"","offsetX":0,"subOut":"","minute":"","goals":"","offsetY":0,"assists":"","reds":""},{"pos":"0","offsetX":0,"assists":"","goals":"","offsetY":0,"minute":"","rating":"","yellows":"","subOut":"","reds":"","id":""},{"assists":"","minute":"","offsetY":0,"pos":"0","rating":"","goals":"","subOut":"","offsetX":0,"id":"","yellows":"","reds":""},{"reds":"","assists":"","offsetY":0,"minute":"","goals":"","subOut":"","offsetX":0,"rating":"","yellows":"","pos":"0","id":""}],"mvp":"p_1789775480517","homeId":"t8","formationHome":"4-3-3","round":4,"homeGoals":3,"lineupHome":[{"subOut":"","rating":"5.1","yellows":"","minute":"","pos":"POR","reds":"","offsetY":5,"assists":"","offsetX":-18,"goals":"","id":"p_1789775412094"},{"offsetY":-1,"rating":"7.0","pos":"LI","assists":"","subOut":"","offsetX":-42,"reds":"","minute":"","goals":"","id":"p_1789775447231","yellows":""},{"id":"p_1789775420557","yellows":"","goals":"","minute":"","reds":"","offsetX":-71,"assists":"","subOut":"","rating":"6.8","pos":"DEF","offsetY":-2},{"pos":"DEF","offsetX":-74,"offsetY":-2,"assists":"","rating":"6.5","subOut":"","goals":"","minute":"","reds":"","yellows":"","id":"p_1789777328229"},{"pos":"LD","goals":"","yellows":"","reds":"","offsetX":-25,"minute":"","assists":"","rating":"6.2","offsetY":15,"subOut":"","id":"p_1789775438389"},{"offsetX":-48,"reds":"","offsetY":51,"assists":"","id":"p_1789775453826","goals":"","subOut":"","pos":"MC","rating":"6.5","minute":"","yellows":""},{"assists":"2","id":"p_1789775462666","goals":"1","offsetY":-8,"minute":"","rating":"9.0","reds":"","offsetX":34,"subOut":"","pos":"MCO","yellows":""},{"reds":"","offsetY":-48,"subOut":"","assists":"","rating":"6.6","offsetX":-48,"minute":"","id":"p_1789777342145","goals":"","pos":"MC","yellows":""},{"assists":"","minute":"","offsetY":-27,"reds":"","goals":"","id":"p_1789775487303","offsetX":0,"subOut":"","rating":"7.2","yellows":"","pos":"EI"},{"offsetX":0,"reds":"","goals":"2","assists":"1","offsetY":0,"id":"p_1789775480517","minute":"","pos":"DC","yellows":"","subOut":"","rating":"10.0"},{"offsetY":35,"subOut":"","reds":"","rating":"6.6","assists":"","offsetX":-1,"minute":"","id":"p_1789775470223","goals":"","yellows":"","pos":"ED"},{"id":"","pos":"0","yellows":"","rating":"","offsetX":0,"subOut":"","goals":"","offsetY":0,"minute":"","assists":"","reds":""},{"id":"","yellows":"","subOut":"","rating":"","offsetX":0,"reds":"","minute":"","offsetY":0,"assists":"","goals":"","pos":"0"},{"pos":"0","rating":"","subOut":"","yellows":"","minute":"","offsetY":0,"assists":"","goals":"","reds":"","offsetX":0,"id":""},{"offsetX":0,"assists":"","id":"","goals":"","offsetY":0,"minute":"","reds":"","yellows":"","subOut":"","rating":"","pos":"0"},{"subOut":"","offsetY":0,"rating":"","assists":"","minute":"","id":"","offsetX":0,"yellows":"","reds":"","pos":"0","goals":""},{"subOut":"","rating":"","offsetY":0,"assists":"","minute":"","offsetX":0,"id":"","yellows":"","reds":"","pos":"0","goals":""}],"awayId":"t1","formationAway":"4-3-3","awayGoals":2},{"id":"m16","formationHome":"4-2-3-1","mvp":"p_1789758655992","awayGoals":2,"formationAway":"4-1-3-2","lineupAway":[{"minute":"","assists":"","id":"p_1789758556104","offsetY":-4,"subOut":"","rating":"5.8","offsetX":20,"goals":"","yellows":"","reds":"","pos":"POR"},{"goals":"","id":"p_1789758637752","yellows":"","reds":"","pos":"LD","offsetX":26,"minute":"","assists":"","offsetY":-6,"rating":"7.4","subOut":""},{"goals":"","assists":"","offsetY":-1,"minute":"","pos":"DEF","reds":"","rating":"7.2","offsetX":77,"subOut":"","id":"p_1789775839120","yellows":""},{"pos":"DEF","reds":"","yellows":"","goals":"","offsetX":77,"rating":"7.2","subOut":"","offsetY":6,"minute":"","id":"p_1789758579203","assists":""},{"assists":"","minute":"","offsetY":15,"pos":"LI","goals":"","rating":"5.8","subOut":"","offsetX":32,"yellows":"","id":"p_1789758567289","reds":""},{"assists":"","offsetY":-2,"minute":"","reds":"","goals":"","offsetX":-13,"subOut":"","rating":"6.9","id":"p_1789758622148","yellows":"","pos":"MD"},{"offsetX":30,"assists":"","goals":"","offsetY":18,"pos":"MC","minute":"","reds":"","subOut":"","yellows":"","rating":"7.3","id":"p_1789775845294"},{"id":"p_1789758676351","offsetX":106,"assists":"","goals":"","offsetY":-1,"pos":"MCD","minute":"","rating":"6.7","yellows":"","subOut":"","reds":""},{"goals":"1","pos":"MC","yellows":"","minute":"","reds":"","rating":"8.7","subOut":"","assists":"1","offsetY":-17,"offsetX":39,"id":"p_1789758655992"},{"id":"p_1789758646366","assists":"","reds":"","offsetY":3,"minute":"","goals":"","subOut":"","offsetX":2,"rating":"6.6","yellows":"","pos":"MI"},{"yellows":"","minute":"","rating":"7.88","id":"p_1789758716065","pos":"DC","subOut":"","goals":"1","assists":"","offsetY":0,"offsetX":0,"reds":""},{"yellows":"","minute":"","goals":"","reds":"","id":"","subOut":"","rating":"","assists":"","offsetY":0,"pos":"0","offsetX":0},{"reds":"","offsetX":0,"goals":"","assists":"","offsetY":0,"pos":"0","minute":"","yellows":"","subOut":"","id":"","rating":""},{"reds":"","goals":"","id":"","yellows":"","offsetX":0,"minute":"","pos":"0","assists":"","subOut":"","offsetY":0,"rating":""},{"id":"","assists":"","offsetY":0,"minute":"","reds":"","goals":"","subOut":"","offsetX":0,"rating":"","yellows":"","pos":"0"},{"offsetX":0,"id":"","offsetY":0,"assists":"","subOut":"","rating":"","reds":"","minute":"","yellows":"","pos":"0","goals":""},{"assists":"","minute":"","offsetY":0,"subOut":"","rating":"","goals":"","offsetX":0,"yellows":"","pos":"0","reds":"","id":""}],"awayId":"t2","round":4,"lineupHome":[{"yellows":"","id":"p_1789775018408","goals":"","minute":"","offsetX":-26,"reds":"","subOut":"","assists":"","pos":"POR","rating":"5.0","offsetY":5},{"offsetX":-30,"offsetY":-7,"assists":"","reds":"","id":"p_1789775066982","subOut":"","rating":"6.8","pos":"LI","minute":"","yellows":"","goals":""},{"offsetX":-80,"id":"p_1789775039411","offsetY":-7,"assists":"","subOut":"","rating":"7.6","reds":"","minute":"","pos":"DEF","yellows":"","goals":""},{"assists":"","id":"p_1789775048962","minute":"","offsetY":3,"rating":"7.2","goals":"","subOut":"","pos":"DEF","offsetX":-80,"yellows":"","reds":""},{"id":"p_1789775059509","rating":"6.2","subOut":"","yellows":"1","reds":"","pos":"LD","minute":"","offsetY":15,"goals":"","assists":"","offsetX":-31},{"offsetY":3,"subOut":"","reds":"","assists":"","rating":"7.2","offsetX":-17,"minute":"","id":"p_1789775087509","yellows":"","goals":"1","pos":"MI"},{"offsetY":27,"pos":"MCD","rating":"7.5","assists":"1","subOut":"","offsetX":-87,"reds":"","minute":"","goals":"","yellows":"","id":"p_1789775073065"},{"reds":"","goals":"","offsetX":43,"assists":"","offsetY":-2,"pos":"MCO","minute":"","id":"p_1789775078995","yellows":"","subOut":"","rating":"6.2"},{"rating":"5.9","subOut":"","offsetY":-30,"assists":"","pos":"MCD","offsetX":-91,"minute":"","id":"p_1789775025113","yellows":"","goals":"","reds":""},{"assists":"","id":"p_1789775107003","minute":"","reds":"","offsetY":-3,"goals":"","offsetX":-15,"subOut":"","rating":"6.2","yellows":"","pos":"MD"},{"reds":"","offsetY":4,"subOut":"","rating":"5.9","assists":"","offsetX":14,"minute":"","id":"p_1789775096290","goals":"","yellows":"","pos":"DC"},{"yellows":"","subOut":"C. Ronaldo","pos":"0","offsetX":0,"rating":"6.4","reds":"","minute":"45","id":"p_1789777120874","offsetY":0,"goals":"","assists":""},{"assists":"","minute":"45","offsetY":0,"id":"p_1789777103078","rating":"6.8","goals":"","subOut":"De Frutos","pos":"0","offsetX":0,"yellows":"","reds":""},{"id":"p_1789777113524","offsetX":0,"offsetY":0,"reds":"","pos":"0","assists":"","goals":"","rating":"6.7","subOut":"Emre Can","minute":"45","yellows":""},{"goals":"","offsetX":0,"pos":"0","reds":"","assists":"","offsetY":0,"id":"","minute":"","yellows":"","rating":"","subOut":""},{"reds":"","assists":"","offsetY":0,"goals":"","minute":"","subOut":"","offsetX":0,"rating":"","pos":"0","yellows":"","id":""},{"pos":"0","yellows":"","goals":"","minute":"","offsetX":0,"rating":"","assists":"","subOut":"","reds":"","id":"","offsetY":0}],"homeGoals":1,"homeId":"t6"},{"homeId":"t4","round":5,"id":"m17","homeGoals":0,"awayGoals":5,"awayId":"t9","lineupHome":[{"id":"p_1789774602498","pos":"POR","rating":"5.8","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-23,"offsetY":4},{"id":"p_1789774667919","pos":"LI","rating":"5.7","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-28,"offsetY":-19},{"id":"p_1789774614344","pos":"DEF","rating":"6.2","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-80,"offsetY":-7},{"id":"p_1789774626175","pos":"DEF","rating":"6.6","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-87,"offsetY":2},{"id":"p_1789776628109","pos":"LD","rating":"5.9","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-41,"offsetY":14},{"id":"p_1789774648964","pos":"MI","rating":"5.9","minute":"","subOut":"","goals":"","assists":"","yellows":"1","reds":"","offsetX":25,"offsetY":2},{"id":"p_1789774681709","pos":"MCD","rating":"6.4","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-85,"offsetY":11},{"id":"p_1789776655217","pos":"MCO","rating":"6.0","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":73,"offsetY":-4},{"id":"p_1789774687786","pos":"MCD","rating":"6.4","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-87,"offsetY":-17},{"id":"p_1789774712827","pos":"MD","rating":"6.0","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":27,"offsetY":-12},{"id":"p_1789774694610","pos":"DC","rating":"5.9","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":25,"offsetY":7},{"id":"p_1789774674662","pos":"0","rating":"5.9","minute":"45","subOut":"Dano","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"p_1789776643477","pos":"0","rating":"6.4","minute":"45","subOut":"Mac Allister","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0}],"lineupAway":[{"id":"p_1789775584651","pos":"POR","rating":"6.9","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":31,"offsetY":-6},{"id":"p_1789775621551","pos":"LD","rating":"7.3","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":42,"offsetY":-11},{"id":"p_1789775611378","pos":"DEF","rating":"6.9","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":95,"offsetY":-12},{"id":"p_1789775592282","pos":"DEF","rating":"6.0","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":91,"offsetY":2},{"id":"p_1789775601169","pos":"LI","rating":"6.5","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":50,"offsetY":16},{"id":"p_1789775636385","pos":"MC","rating":"7.7","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":95,"offsetY":56},{"id":"p_1789777446058","pos":"MCO","rating":"10","minute":"","subOut":"","goals":"2","assists":"1","yellows":"","reds":"","offsetX":-42,"offsetY":3},{"id":"p_1789775646388","pos":"MC","rating":"7.6","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":95,"offsetY":-48},{"id":"p_1789777460511","pos":"ED","rating":"8.2","minute":"","subOut":"","goals":"","assists":"1","yellows":"","reds":"","offsetX":27,"offsetY":-30},{"id":"p_1789775654531","pos":"DC","rating":"10","minute":"","subOut":"","goals":"3","assists":"","yellows":"","reds":"","offsetX":-11,"offsetY":-2},{"id":"p_1789775669385","pos":"EI","rating":"6.9","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":15,"offsetY":36},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0}],"formationHome":"4-2-3-1","formationAway":"4-3-3","mvp":"p_1789775654531"},{"homeId":"t7","formationHome":"4-2-3-1","awayGoals":4,"awayId":"t8","round":5,"id":"m18","lineupHome":[{"id":"p_1789775231868","pos":"POR","rating":"6.4","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-25,"offsetY":-6},{"id":"p_1789775254757","pos":"LI","rating":"5.6","minute":"","subOut":"","goals":"","assists":"","yellows":"1","reds":"","offsetX":-44,"offsetY":-11},{"id":"p_1789775238164","pos":"DEF","rating":"5.3","minute":"","subOut":"","goals":"","assists":"","yellows":"1","reds":"","offsetX":-79,"offsetY":-8},{"id":"p_1789775247612","pos":"DEF","rating":"6.4","minute":"","subOut":"","goals":"","assists":"","yellows":"1","reds":"","offsetX":-81,"offsetY":2},{"id":"p_1789775272926","pos":"LD","rating":"7.7","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-39,"offsetY":15},{"id":"p_1789775306911","pos":"MI","rating":"6.2","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":8,"offsetY":6},{"id":"p_1789777245156","pos":"MCD","rating":"5.7","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-96,"offsetY":15},{"id":"p_1789775267243","pos":"MCO","rating":"7.5","minute":"","subOut":"","goals":"","assists":"2","yellows":"","reds":"","offsetX":65,"offsetY":-11},{"id":"p_1789775282335","pos":"MC","rating":"6.4","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-99,"offsetY":-36},{"id":"p_1789775296339","pos":"MD","rating":"6.3","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":10,"offsetY":-16},{"id":"p_1789775288010","pos":"DC","rating":"8.6","minute":"","subOut":"","goals":"2","assists":"","yellows":"","reds":"","offsetX":19,"offsetY":-3},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0}],"lineupAway":[{"id":"p_1789775412094","pos":"POR","rating":"5.2","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":19,"offsetY":-1},{"id":"p_1789775438389","pos":"LD","rating":"6.9","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":21,"offsetY":-1},{"id":"p_1789775420557","pos":"DEF","rating":"7.9","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":72,"offsetY":-2},{"id":"p_1789777328229","pos":"DEF","rating":"6.9","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":78,"offsetY":12},{"id":"p_1789775447231","pos":"LI","rating":"7.5","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":27,"offsetY":16},{"id":"p_1789777342145","pos":"MC","rating":"7.2","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":30,"offsetY":48},{"id":"p_1789775462666","pos":"MCO","rating":"8.8","minute":"","subOut":"","goals":"1","assists":"2","yellows":"","reds":"","offsetX":-54,"offsetY":0},{"id":"p_1789775453826","pos":"MC","rating":"7.0","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":31,"offsetY":-56},{"id":"p_1789775470223","pos":"ED","rating":"6.3","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-9,"offsetY":-22},{"id":"p_1789775480517","pos":"DC","rating":"10","minute":"","subOut":"","goals":"3","assists":"","yellows":"","reds":"","offsetX":-11,"offsetY":-1},{"id":"p_1789775487303","pos":"EI","rating":"7.5","minute":"","subOut":"","goals":"","assists":"1","yellows":"","reds":"","offsetX":-2,"offsetY":29},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0}],"mvp":"p_1789775480517","formationAway":"4-3-3","homeGoals":2},{"homeId":"t3","id":"m19","awayGoals":null,"homeGoals":null,"round":5,"awayId":"t6"},{"mvp":"p_1789758716065","round":5,"homeGoals":1,"formationAway":"4-3-3","id":"m20","homeId":"t1","lineupAway":[{"id":"p_1789758556104","pos":"POR","rating":"5.6","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":12,"offsetY":-1},{"id":"p_1789758637752","pos":"LD","rating":"6.4","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":25,"offsetY":-7},{"id":"p_1789758579203","pos":"DEF","rating":"7.8","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":69,"offsetY":-1},{"id":"p_1789775839120","pos":"DEF","rating":"6.1","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":67,"offsetY":9},{"id":"p_1789758567289","pos":"LI","rating":"7.9","minute":"","subOut":"","goals":"1","assists":"","yellows":"","reds":"","offsetX":38,"offsetY":23},{"id":"p_1789758622148","pos":"MD","rating":"6.6","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-32,"offsetY":0},{"id":"p_1789775845294","pos":"MC","rating":"8.2","minute":"","subOut":"","goals":"","assists":"1","yellows":"","reds":"","offsetX":11,"offsetY":9},{"id":"p_1789758676351","pos":"MCO","rating":"8.0","minute":"","subOut":"","goals":"1","assists":"1","yellows":"","reds":"","offsetX":99,"offsetY":-9},{"id":"p_1789758655992","pos":"MC","rating":"10.0","minute":"","subOut":"","goals":"5","assists":"1","yellows":"","reds":"","offsetX":11,"offsetY":-30},{"id":"p_1789758646366","pos":"MI","rating":"8.8","minute":"","subOut":"","goals":"","assists":"2","yellows":"","reds":"","offsetX":-21,"offsetY":-1},{"id":"p_1789758716065","pos":"DC","rating":"10.0","minute":"","subOut":"","goals":"4","assists":"3","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0}],"awayGoals":11,"awayId":"t2","formationHome":"4-3-3","lineupHome":[{"id":"p_1789773699848","pos":"POR","rating":"4.0","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-23,"offsetY":6},{"id":"p_1789773755947","pos":"LI","rating":"6.4","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-37,"offsetY":-16},{"id":"p_1789773733507","pos":"DEF","rating":"5.9","minute":"","subOut":"","goals":"","assists":"","yellows":"1","reds":"","offsetX":-77,"offsetY":-7},{"id":"p_1789773724813","pos":"DEF","rating":"7.5","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-75,"offsetY":6},{"id":"p_1789773765743","pos":"LD","rating":"6.3","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-37,"offsetY":17},{"id":"p_1789773779792","pos":"MC","rating":"6.2","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-43,"offsetY":62},{"id":"p_1789773772738","pos":"MCO","rating":"6.5","minute":"","subOut":"","goals":"1","assists":"","yellows":"","reds":"","offsetX":31,"offsetY":3},{"id":"p_1789773786885","pos":"MC","rating":"5.9","minute":"","subOut":"","goals":"","assists":"","yellows":"1","reds":"","offsetX":-51,"offsetY":-51},{"id":"p_1789773801135","pos":"EI","rating":"5.9","minute":"","subOut":"","goals":"","assists":"","yellows":"1","reds":"","offsetX":-3,"offsetY":-19},{"id":"p_1789773794611","pos":"DC","rating":"6.8","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":7,"offsetY":0},{"id":"p_1789773741881","pos":"ED","rating":"6.7","minute":"","subOut":"","goals":"","assists":"1","yellows":"","reds":"","offsetX":-5,"offsetY":25},{"id":"p_1789776856332","pos":"0","rating":"6.0","minute":"51","subOut":"Mendy","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0}]},{"lineupHome":[{"offsetX":-25,"pos":"POR","offsetY":5,"assists":"","id":"p_1789775412094","rating":"6.6","subOut":"","goals":"","reds":"","minute":"","yellows":""},{"yellows":"1","pos":"LI","minute":"","goals":"","rating":"6.5","subOut":"","assists":"","offsetY":-13,"reds":"","offsetX":-32,"id":"p_1789775447231"},{"assists":"","minute":"","id":"p_1789775428209","offsetY":-2,"rating":"8.2","subOut":"","goals":"","pos":"DEF","offsetX":-72,"yellows":"","reds":""},{"subOut":"","rating":"6.0","offsetY":10,"assists":"","minute":"","offsetX":-67,"id":"p_1789775420557","yellows":"","reds":"","pos":"DEF","goals":""},{"rating":"6.2","subOut":"","offsetY":25,"assists":"","pos":"LD","offsetX":-34,"minute":"","id":"p_1789775438389","yellows":"","goals":"","reds":""},{"id":"p_1789777342145","offsetX":-52,"offsetY":57,"reds":"","assists":"","pos":"MC","goals":"","rating":"6.6","subOut":"","minute":"","yellows":""},{"goals":"1","pos":"MCO","yellows":"","reds":"","id":"p_1789775462666","offsetX":34,"minute":"","assists":"1","offsetY":0,"rating":"8.9","subOut":""},{"goals":"1","yellows":"","pos":"MC","minute":"","reds":"","rating":"7.4","subOut":"","assists":"","id":"p_1789775453826","offsetY":-62,"offsetX":-52},{"pos":"EI","assists":"1","minute":"","offsetY":-25,"goals":"","rating":"7.7","subOut":"","offsetX":1,"yellows":"1","reds":"","id":"p_1789775487303"},{"offsetX":16,"id":"p_1789775480517","assists":"1","offsetY":-2,"goals":"3","minute":"","reds":"","yellows":"","subOut":"","pos":"DC","rating":"10.0"},{"minute":"","yellows":"","id":"p_1789775470223","subOut":"","rating":"6.9","goals":"","assists":"1","reds":"","offsetY":21,"pos":"ED","offsetX":-2},{"assists":"","reds":"","minute":"","offsetY":0,"goals":"","subOut":"","offsetX":0,"rating":"","pos":"0","yellows":"","id":""},{"offsetX":0,"offsetY":0,"assists":"","subOut":"","pos":"0","rating":"","reds":"","minute":"","id":"","goals":"","yellows":""},{"rating":"","subOut":"","offsetY":0,"assists":"","pos":"0","offsetX":0,"minute":"","id":"","yellows":"","goals":"","reds":""},{"subOut":"","rating":"","offsetY":0,"assists":"","minute":"","offsetX":0,"id":"","yellows":"","reds":"","pos":"0","goals":""},{"goals":"","assists":"","offsetY":0,"minute":"","id":"","pos":"0","offsetX":0,"rating":"","reds":"","subOut":"","yellows":""},{"yellows":"","minute":"","goals":"","reds":"","id":"","subOut":"","rating":"","assists":"","offsetY":0,"pos":"0","offsetX":0}],"awayId":"t5","formationHome":"4-3-3","homeId":"t8","mvp":"p_1789775480517","homeGoals":5,"lineupAway":[{"pos":"POR","yellows":"","goals":"","minute":"","offsetX":29,"assists":"","rating":"4.0","reds":"","subOut":"","offsetY":0,"id":"p_1789774845324"},{"reds":"","assists":"","minute":"","offsetY":-12,"goals":"","offsetX":7,"subOut":"","rating":"6.5","yellows":"","pos":"LD","id":"p_1789774872895"},{"yellows":"","minute":"","subOut":"","rating":"6.2","goals":"","assists":"","reds":"","pos":"DEF","offsetY":0,"id":"p_1789774855109","offsetX":70},{"subOut":"","offsetY":8,"rating":"6.7","assists":"","minute":"","offsetX":71,"pos":"DEF","reds":"","yellows":"","goals":"","id":"p_1789774864561"},{"offsetX":25,"offsetY":17,"assists":"","id":"p_1789774879200","reds":"","subOut":"","rating":"7.2","pos":"LI","minute":"","goals":"","yellows":""},{"assists":"","minute":"","offsetY":62,"pos":"MC","rating":"5.9","goals":"","subOut":"","offsetX":34,"yellows":"","id":"p_1789776991799","reds":""},{"id":"p_1789774903802","goals":"","assists":"1","offsetY":7,"minute":"","reds":"","offsetX":-45,"rating":"6.9","subOut":"","pos":"MCO","yellows":""},{"yellows":"","minute":"","pos":"MC","rating":"6.7","goals":"","subOut":"","assists":"","id":"p_1789774897178","offsetY":-57,"reds":"","offsetX":38},{"reds":"","goals":"","yellows":"","pos":"ED","minute":"","offsetX":-3,"assists":"","id":"p_1789774890194","offsetY":-33,"subOut":"","rating":"5.9"},{"goals":"1","offsetX":-19,"pos":"DC","reds":"","assists":"","offsetY":2,"id":"p_1789774920173","minute":"","yellows":"","rating":"7.6","subOut":""},{"assists":"","minute":"","offsetY":32,"reds":"","goals":"","offsetX":1,"subOut":"","id":"p_1789774926829","rating":"6.1","yellows":"","pos":"EI"},{"reds":"","offsetX":0,"offsetY":0,"assists":"","id":"","goals":"","subOut":"","pos":"0","rating":"","minute":"","yellows":""},{"yellows":"","id":"","minute":"","rating":"","subOut":"","goals":"","pos":"0","assists":"","offsetY":0,"reds":"","offsetX":0},{"assists":"","minute":"","offsetY":0,"rating":"","goals":"","subOut":"","id":"","pos":"0","offsetX":0,"yellows":"","reds":""},{"reds":"","yellows":"","goals":"","minute":"","subOut":"","rating":"","assists":"","offsetY":0,"pos":"0","id":"","offsetX":0},{"goals":"","id":"","pos":"0","yellows":"","reds":"","offsetX":0,"minute":"","assists":"","rating":"","offsetY":0,"subOut":""},{"yellows":"","minute":"","subOut":"","rating":"","goals":"","assists":"","reds":"","pos":"0","offsetY":0,"id":"","offsetX":0}],"round":6,"id":"m21","awayGoals":1,"formationAway":"4-3-3"},{"awayId":"t4","round":6,"awayGoals":null,"id":"m22","homeGoals":null,"homeId":"t6"},{"mvp":"p_1789775845294","lineupHome":[{"id":"p_1789758556104","offsetX":-30,"reds":"","goals":"","assists":"","offsetY":4,"minute":"","yellows":"","subOut":"","rating":"4.2","pos":"POR"},{"offsetX":-50,"pos":"LI","offsetY":-8,"assists":"","id":"p_1789758567289","rating":"6.0","subOut":"","goals":"","minute":"","yellows":"","reds":""},{"goals":"1","assists":"","offsetY":-2,"minute":"","id":"p_1789758579203","pos":"DEF","offsetX":-86,"rating":"8.3","reds":"","subOut":"","yellows":""},{"pos":"DEF","yellows":"","minute":"","rating":"8.5","goals":"","subOut":"","assists":"","offsetY":-1,"reds":"","id":"p_1789775839120","offsetX":-82},{"subOut":"","yellows":"","reds":"","rating":"6.6","id":"p_1789758637752","minute":"","offsetY":12,"goals":"","assists":"","pos":"LD","offsetX":-54},{"minute":"","yellows":"","subOut":"","rating":"8.1","id":"p_1789758646366","goals":"1","assists":"","offsetY":6,"reds":"","pos":"MI","offsetX":35},{"rating":"9.0","yellows":"","subOut":"","pos":"MC","id":"p_1789758655992","minute":"","reds":"","offsetY":8,"goals":"1","assists":"","offsetX":-17},{"reds":"","goals":"","offsetX":-110,"assists":"1","offsetY":-9,"pos":"MCD","minute":"","id":"p_1789758676351","yellows":"","subOut":"","rating":"7.4"},{"goals":"1","offsetX":-21,"id":"p_1789775845294","assists":"2","pos":"MC","reds":"","offsetY":-26,"minute":"","yellows":"","rating":"9.3","subOut":""},{"id":"p_1789758622148","reds":"","yellows":"","pos":"MD","offsetX":28,"goals":"","rating":"7.0","subOut":"","offsetY":0,"assists":"","minute":""},{"pos":"DC","yellows":"","rating":"9.1","offsetX":8,"subOut":"","id":"p_1789758716065","goals":"1","reds":"","offsetY":2,"minute":"","assists":"1"},{"rating":"","subOut":"","yellows":"","pos":"0","minute":"","offsetY":0,"assists":"","id":"","goals":"","reds":"","offsetX":0},{"assists":"","minute":"","offsetY":0,"subOut":"","rating":"","goals":"","offsetX":0,"yellows":"","pos":"0","reds":"","id":""},{"goals":"","yellows":"","pos":"0","minute":"","reds":"","rating":"","subOut":"","assists":"","offsetY":0,"id":"","offsetX":0},{"pos":"0","goals":"","offsetX":0,"reds":"","assists":"","offsetY":0,"minute":"","yellows":"","rating":"","id":"","subOut":""},{"reds":"","offsetX":0,"goals":"","assists":"","offsetY":0,"pos":"0","minute":"","yellows":"","id":"","subOut":"","rating":""},{"subOut":"","id":"","offsetY":0,"rating":"","assists":"","minute":"","offsetX":0,"yellows":"","reds":"","pos":"0","goals":""}],"homeGoals":5,"round":6,"id":"m23","lineupAway":[{"goals":"","assists":"","pos":"POR","offsetY":0,"minute":"","reds":"","offsetX":30,"rating":"4.8","subOut":"","yellows":"","id":"p_1789775231868"},{"offsetX":24,"id":"p_1789775272926","reds":"","offsetY":-1,"assists":"","subOut":"","goals":"","rating":"6.1","minute":"","pos":"LD","yellows":""},{"assists":"1","pos":"DEF","minute":"","offsetY":1,"goals":"","rating":"7.6","subOut":"","offsetX":82,"yellows":"","reds":"","id":"p_1789775247612"},{"reds":"","yellows":"","minute":"","goals":"","subOut":"","rating":"7.0","assists":"","id":"p_1789775238164","offsetY":1,"pos":"DEF","offsetX":78},{"pos":"LI","goals":"","yellows":"","minute":"","offsetX":29,"id":"p_1789775254757","rating":"6.3","assists":"","reds":"","subOut":"","offsetY":11},{"id":"p_1789775296339","yellows":"","goals":"","minute":"","reds":"","offsetX":-11,"subOut":"","assists":"1","rating":"6.4","pos":"MD","offsetY":7},{"offsetX":94,"id":"p_1789777245156","assists":"","goals":"","pos":"MCD","offsetY":25,"minute":"","yellows":"","rating":"6.2","subOut":"","reds":""},{"goals":"","pos":"MCO","assists":"","offsetY":-1,"minute":"","reds":"","rating":"6.2","offsetX":-55,"subOut":"","yellows":"","id":"p_1789775267243"},{"yellows":"","minute":"","reds":"","goals":"","subOut":"","rating":"7.0","id":"p_1789775282335","assists":"","offsetY":-25,"pos":"MCD","offsetX":94},{"yellows":"","minute":"","pos":"MI","rating":"6.8","goals":"","subOut":"","assists":"","id":"p_1789775306911","offsetY":-16,"reds":"","offsetX":-10},{"offsetX":-14,"reds":"","goals":"2","assists":"","offsetY":5,"id":"p_1789775288010","minute":"","pos":"DC","yellows":"","subOut":"","rating":"8.2"},{"yellows":"","minute":"","reds":"","goals":"","subOut":"","id":"","rating":"","assists":"","offsetY":0,"pos":"0","offsetX":0},{"reds":"","offsetY":0,"subOut":"","rating":"","assists":"","offsetX":0,"minute":"","goals":"","id":"","pos":"0","yellows":""},{"goals":"","pos":"0","reds":"","yellows":"","offsetX":0,"minute":"","id":"","assists":"","offsetY":0,"rating":"","subOut":""},{"reds":"","goals":"","yellows":"","id":"","offsetX":0,"minute":"","pos":"0","assists":"","offsetY":0,"subOut":"","rating":""},{"minute":"","yellows":"","subOut":"","rating":"","goals":"","id":"","assists":"","reds":"","offsetY":0,"pos":"0","offsetX":0},{"reds":"","offsetX":0,"id":"","goals":"","assists":"","offsetY":0,"minute":"","yellows":"","pos":"0","subOut":"","rating":""}],"formationHome":"4-5-1","awayGoals":2,"homeId":"t2","formationAway":"4-2-3-1","awayId":"t7"},{"formationAway":"3-5-2","mvp":"p_1789774164647","homeGoals":1,"round":6,"lineupHome":[{"offsetX":-24,"pos":"POR","offsetY":7,"assists":"","rating":"6.2","subOut":"","id":"p_1789773699848","goals":"","reds":"","minute":"","yellows":""},{"offsetX":-40,"id":"p_1789773755947","pos":"LI","offsetY":-9,"assists":"","rating":"7.2","subOut":"","goals":"","minute":"","yellows":"","reds":""},{"goals":"","pos":"DEF","yellows":"","minute":"","reds":"","rating":"7.4","subOut":"","assists":"","offsetY":-8,"id":"p_1789773724813","offsetX":-81},{"goals":"","pos":"DEF","reds":"","yellows":"","id":"p_1789773733507","offsetX":-74,"minute":"","assists":"","rating":"7.1","offsetY":4,"subOut":""},{"assists":"","minute":"","offsetY":19,"pos":"LD","rating":"7.9","subOut":"","goals":"","offsetX":-43,"id":"p_1789773765743","yellows":"","reds":""},{"pos":"MC","yellows":"1","id":"p_1789773779792","rating":"6.1","subOut":"","offsetX":-68,"goals":"","offsetY":61,"minute":"","assists":"","reds":""},{"yellows":"","goals":"","minute":"","pos":"MCO","id":"p_1789773772738","rating":"5.7","reds":"","subOut":"","assists":"","offsetY":7,"offsetX":40},{"reds":"","goals":"","yellows":"","offsetX":-65,"pos":"MC","minute":"","id":"p_1789773786885","assists":"","offsetY":-49,"subOut":"","rating":"7.1"},{"reds":"","subOut":"","yellows":"1","rating":"6.9","minute":"","offsetY":-20,"pos":"EI","goals":"1","assists":"","offsetX":0,"id":"p_1789773801135"},{"yellows":"","minute":"","rating":"6.4","id":"p_1789773794611","goals":"","subOut":"","pos":"DC","assists":"","offsetY":3,"offsetX":10,"reds":""},{"pos":"ED","yellows":"","goals":"","minute":"","offsetX":1,"assists":"","rating":"6.3","reds":"","subOut":"","id":"p_1789773741881","offsetY":37},{"assists":"","goals":"","offsetY":0,"minute":"","pos":"0","id":"","rating":"","offsetX":0,"reds":"","subOut":"","yellows":""},{"pos":"0","goals":"","yellows":"","minute":"","id":"","offsetX":0,"assists":"","reds":"","rating":"","subOut":"","offsetY":0},{"yellows":"","pos":"0","minute":"","goals":"","rating":"","subOut":"","assists":"","offsetY":0,"reds":"","id":"","offsetX":0},{"pos":"0","reds":"","yellows":"","id":"","offsetX":0,"goals":"","rating":"","subOut":"","offsetY":0,"minute":"","assists":""},{"yellows":"","minute":"","subOut":"","rating":"","goals":"","assists":"","pos":"0","reds":"","offsetY":0,"id":"","offsetX":0},{"reds":"","subOut":"","rating":"","yellows":"","minute":"","offsetY":0,"pos":"0","goals":"","id":"","assists":"","offsetX":0}],"formationHome":"4-3-3","homeId":"t1","lineupAway":[{"id":"p_1789774078106","offsetX":5,"offsetY":0,"assists":"","pos":"POR","rating":"5.4","subOut":"","minute":"","goals":"","yellows":"","reds":""},{"assists":"","reds":"","minute":"","offsetY":-6,"goals":"","id":"p_1789774085024","subOut":"","offsetX":29,"rating":"7.4","yellows":"","pos":"DEF"},{"offsetX":39,"pos":"DEF","reds":"","offsetY":2,"assists":"","goals":"","id":"p_1789774095752","rating":"6.2","subOut":"","minute":"","yellows":""},{"pos":"DEF","rating":"7.5","yellows":"","subOut":"","reds":"","minute":"","goals":"","offsetY":1,"assists":"","offsetX":38,"id":"p_1789774113394"},{"pos":"MD","rating":"6.8","yellows":"","subOut":"","reds":"","minute":"","offsetY":-2,"goals":"","id":"p_1789774105748","assists":"","offsetX":-6},{"yellows":"","id":"p_1789774120097","pos":"MC","goals":"","minute":"","offsetX":44,"rating":"7.0","assists":"","subOut":"","offsetY":3,"reds":""},{"yellows":"","minute":"","id":"p_1789774126201","subOut":"","rating":"6.5","goals":"1","assists":"","reds":"","offsetY":-5,"pos":"MCO","offsetX":-51},{"offsetY":-8,"subOut":"","reds":"","assists":"","rating":"7.3","offsetX":40,"id":"p_1789774132131","minute":"","yellows":"","goals":"","pos":"MC"},{"pos":"MI","rating":"6.7","subOut":"","yellows":"","reds":"","minute":"","offsetY":-2,"goals":"","assists":"","offsetX":-6,"id":"p_1789774172060"},{"id":"p_1789774140350","yellows":"","goals":"","pos":"DC","minute":"","offsetX":-6,"assists":"1","rating":"7.0","subOut":"","reds":"","offsetY":12},{"pos":"DC","goals":"1","yellows":"","id":"p_1789774164647","minute":"","offsetX":-15,"reds":"","assists":"","rating":"8.1","subOut":"","offsetY":-12},{"minute":"51","yellows":"","subOut":"Tielemans","rating":"7.3","goals":"","reds":"","id":"p_1789775969012","assists":"","pos":"0","offsetY":0,"offsetX":0},{"rating":"6.9","id":"p_1789775962891","subOut":"Koundé","offsetY":0,"assists":"","minute":"73","offsetX":0,"pos":"0","yellows":"","goals":"","reds":""},{"yellows":"","goals":"","reds":"","minute":"","pos":"0","id":"","offsetX":0,"assists":"","subOut":"","rating":"","offsetY":0},{"yellows":"","minute":"","id":"","rating":"","goals":"","subOut":"","pos":"0","assists":"","offsetY":0,"reds":"","offsetX":0},{"yellows":"","minute":"","goals":"","reds":"","id":"","subOut":"","rating":"","assists":"","offsetY":0,"pos":"0","offsetX":0},{"offsetY":0,"rating":"","subOut":"","id":"","assists":"","offsetX":0,"reds":"","pos":"0","minute":"","goals":"","yellows":""}],"awayGoals":2,"id":"m24","awayId":"t3"},{"round":7,"awayGoals":null,"homeGoals":null,"homeId":"t9","awayId":"t6","id":"m25"},{"homeGoals":4,"formationAway":"4-5-1","lineupAway":[{"offsetY":-2,"id":"p_1789758556104","rating":"4.0","assists":"","subOut":"","offsetX":22,"reds":"","pos":"POR","minute":"","goals":"","yellows":""},{"subOut":"","rating":"6.6","yellows":"","reds":"","minute":"","id":"p_1789758637752","offsetY":-11,"goals":"","assists":"","pos":"LD","offsetX":28},{"id":"p_1789758579203","offsetX":79,"offsetY":-2,"reds":"","pos":"DEF","assists":"1","goals":"","rating":"7.6","subOut":"","yellows":"","minute":""},{"offsetX":74,"pos":"DEF","offsetY":5,"assists":"","id":"p_1789775839120","rating":"5.3","subOut":"","goals":"","minute":"","yellows":"","reds":""},{"pos":"LI","id":"p_1789758567289","yellows":"","rating":"5.9","subOut":"","offsetX":28,"minute":"","offsetY":24,"goals":"","assists":"","reds":""},{"offsetY":-14,"subOut":"","assists":"1","rating":"6.9","reds":"","offsetX":-28,"minute":"","id":"p_1789758646366","goals":"","yellows":"","pos":"MD"},{"offsetX":23,"offsetY":10,"assists":"2","subOut":"","pos":"MC","rating":"9.5","reds":"","minute":"","id":"p_1789758655992","goals":"1","yellows":""},{"reds":"","goals":"","yellows":"","pos":"MCD","minute":"","offsetX":93,"id":"p_1789758676351","assists":"","offsetY":2,"subOut":"","rating":"6.5"},{"reds":"","id":"p_1789775845294","yellows":"","offsetX":22,"subOut":"","rating":"6.9","goals":"","offsetY":-18,"pos":"MC","minute":"","assists":"1"},{"yellows":"","minute":"","reds":"","goals":"2","id":"p_1789758622148","subOut":"","rating":"8.0","assists":"","offsetY":-7,"pos":"MI","offsetX":-11},{"id":"p_1789758716065","goals":"2","yellows":"","reds":"","pos":"DC","offsetX":-11,"minute":"","assists":"","offsetY":6,"rating":"8.9","subOut":""},{"id":"","minute":"","assists":"","offsetY":0,"subOut":"","rating":"","offsetX":0,"goals":"","yellows":"","reds":"","pos":"0"},{"offsetX":0,"id":"","assists":"","pos":"0","goals":"","offsetY":0,"minute":"","yellows":"","rating":"","subOut":"","reds":""},{"minute":"","assists":"","offsetY":0,"subOut":"","rating":"","offsetX":0,"id":"","goals":"","yellows":"","reds":"","pos":"0"},{"yellows":"","reds":"","goals":"","minute":"","subOut":"","rating":"","assists":"","pos":"0","offsetY":0,"id":"","offsetX":0},{"assists":"","minute":"","pos":"0","offsetY":0,"rating":"","goals":"","subOut":"","offsetX":0,"yellows":"","id":"","reds":""},{"goals":"","id":"","yellows":"","pos":"0","reds":"","offsetX":0,"minute":"","assists":"","rating":"","offsetY":0,"subOut":""}],"homeId":"t5","lineupHome":[{"assists":"","pos":"POR","minute":"","offsetY":3,"rating":"4.0","goals":"","subOut":"","offsetX":-15,"yellows":"","reds":"","id":"p_1789774845324"},{"yellows":"","id":"p_1789774879200","subOut":"","reds":"","offsetX":9,"rating":"6.6","pos":"LI","minute":"","offsetY":-14,"goals":"","assists":""},{"pos":"DEF","yellows":"","rating":"6.7","subOut":"","offsetX":-46,"goals":"","id":"p_1789774855109","offsetY":-8,"reds":"","minute":"","assists":""},{"pos":"DEF","offsetX":-44,"goals":"","assists":"","offsetY":3,"minute":"","id":"p_1789774864561","yellows":"","rating":"7.0","reds":"","subOut":""},{"reds":"","subOut":"","yellows":"","rating":"6.7","minute":"","pos":"LD","offsetY":15,"goals":"","assists":"","offsetX":5,"id":"p_1789774872895"},{"id":"p_1789776991799","yellows":"","goals":"1","minute":"","reds":"","offsetX":-20,"assists":"","subOut":"","rating":"7.4","pos":"MC","offsetY":39},{"rating":"8.6","offsetY":-1,"subOut":"","assists":"","pos":"MCO","offsetX":58,"minute":"","id":"p_1789774903802","yellows":"","goals":"2","reds":""},{"yellows":"","minute":"","rating":"6.7","id":"p_1789774897178","subOut":"","goals":"","pos":"MC","assists":"","offsetY":-40,"reds":"","offsetX":-15},{"goals":"","pos":"EI","assists":"","offsetY":-32,"minute":"","reds":"","rating":"6.4","offsetX":2,"subOut":"","yellows":"","id":"p_1789774926829"},{"subOut":"","offsetY":5,"rating":"8.8","assists":"1","minute":"","offsetX":11,"id":"p_1789774920173","yellows":"","reds":"","pos":"DC","goals":"1"},{"id":"p_1789774890194","yellows":"","goals":"","pos":"ED","minute":"","offsetX":7,"assists":"2","rating":"8.7","subOut":"","reds":"","offsetY":38},{"subOut":"","id":"","rating":"","offsetY":0,"assists":"","minute":"","offsetX":0,"reds":"","yellows":"","goals":"","pos":"0"},{"reds":"","goals":"","yellows":"","id":"","minute":"","offsetX":0,"pos":"0","assists":"","offsetY":0,"subOut":"","rating":""},{"assists":"","minute":"","offsetY":0,"reds":"","goals":"","offsetX":0,"subOut":"","rating":"","id":"","yellows":"","pos":"0"},{"assists":"","reds":"","minute":"","offsetY":0,"id":"","goals":"","subOut":"","offsetX":0,"rating":"","yellows":"","pos":"0"},{"yellows":"","minute":"","pos":"0","goals":"","rating":"","subOut":"","assists":"","offsetY":0,"id":"","reds":"","offsetX":0},{"rating":"","subOut":"","offsetY":0,"assists":"","pos":"0","offsetX":0,"minute":"","id":"","yellows":"","reds":"","goals":""}],"round":7,"mvp":"p_1789758655992","awayId":"t2","awayGoals":5,"id":"m26","formationHome":"4-3-3"},{"homeId":"t4","round":7,"awayId":"t1","id":"m27","awayGoals":null,"homeGoals":null},{"homeGoals":null,"id":"m28","awayGoals":null,"awayId":"t3","round":7,"homeId":"t7"},{"awayId":"t8","formationHome":"4-5-1","homeGoals":7,"homeId":"t2","formationAway":"4-3-3","lineupHome":[{"reds":"","goals":"","yellows":"","pos":"POR","offsetX":-28,"minute":"","id":"p_1789758556104","assists":"","offsetY":-3,"subOut":"","rating":"6.2"},{"reds":"","id":"p_1789758567289","yellows":"","offsetX":-55,"subOut":"","goals":"","rating":"8.1","offsetY":-11,"pos":"LI","minute":"","assists":""},{"reds":"","yellows":"","offsetX":-80,"pos":"DEF","subOut":"","goals":"","rating":"7.5","id":"p_1789758579203","offsetY":-6,"minute":"","assists":""},{"offsetY":6,"id":"p_1789775839120","rating":"6.2","assists":"","subOut":"","offsetX":-84,"pos":"DEF","reds":"","minute":"","goals":"","yellows":""},{"yellows":"","reds":"","minute":"","goals":"","subOut":"","rating":"6.6","pos":"LD","assists":"","offsetY":18,"offsetX":-58,"id":"p_1789758637752"},{"yellows":"","minute":"","id":"p_1789758646366","subOut":"","rating":"7.7","goals":"1","assists":"1","reds":"","offsetY":-3,"pos":"MI","offsetX":31},{"goals":"","assists":"4","offsetY":9,"minute":"","pos":"MC","rating":"8.9","offsetX":-34,"subOut":"","reds":"","id":"p_1789775845294","yellows":""},{"subOut":"","rating":"6.9","yellows":"","minute":"","reds":"","offsetY":-8,"pos":"MCD","assists":"","id":"p_1789758676351","offsetX":-115,"goals":""},{"pos":"MC","yellows":"","goals":"2","minute":"","offsetX":-35,"rating":"9.0","assists":"","reds":"","subOut":"","id":"p_1789758655992","offsetY":-22},{"rating":"6.7","subOut":"","pos":"MD","yellows":"","minute":"","offsetY":-5,"assists":"","goals":"","reds":"","offsetX":32,"id":"p_1789758622148"},{"offsetX":0,"reds":"","id":"p_1789758716065","offsetY":0,"assists":"1","subOut":"","goals":"4","rating":"10.0","minute":"","pos":"DC","yellows":""},{"id":"","reds":"","yellows":"","offsetX":0,"subOut":"","rating":"","goals":"","offsetY":0,"minute":"","assists":"","pos":"0"},{"pos":"0","offsetX":0,"assists":"","goals":"","offsetY":0,"minute":"","yellows":"","rating":"","reds":"","subOut":"","id":""},{"goals":"","assists":"","offsetY":0,"minute":"","id":"","pos":"0","rating":"","offsetX":0,"reds":"","subOut":"","yellows":""},{"yellows":"","id":"","goals":"","pos":"0","minute":"","offsetX":0,"assists":"","rating":"","subOut":"","offsetY":0,"reds":""},{"pos":"0","rating":"","yellows":"","subOut":"","reds":"","minute":"","goals":"","offsetY":0,"assists":"","offsetX":0,"id":""},{"goals":"","pos":"0","yellows":"","reds":"","offsetX":0,"minute":"","assists":"","rating":"","offsetY":0,"id":"","subOut":""}],"id":"m29","mvp":"p_1789758716065","lineupAway":[{"reds":"","id":"p_1789775412094","yellows":"","offsetX":23,"subOut":"","goals":"","rating":"4.0","offsetY":2,"pos":"POR","minute":"","assists":""},{"reds":"","id":"p_1789775438389","yellows":"","offsetX":5,"subOut":"","rating":"6.9","goals":"","pos":"LD","offsetY":-13,"minute":"","assists":""},{"reds":"","assists":"","offsetY":-3,"minute":"","goals":"","offsetX":75,"subOut":"","rating":"5.7","pos":"DEF","yellows":"","id":"p_1789775420557"},{"goals":"","pos":"DEF","offsetX":74,"assists":"","reds":"","offsetY":27,"minute":"","yellows":"","rating":"7.4","id":"p_1789777328229","subOut":""},{"yellows":"","pos":"LI","minute":"","goals":"","rating":"5.8","subOut":"","assists":"","offsetY":22,"reds":"","id":"p_1789775447231","offsetX":13},{"rating":"6.8","subOut":"","yellows":"","id":"p_1789777342145","reds":"","pos":"MC","minute":"","offsetY":38,"goals":"","assists":"","offsetX":17},{"assists":"","goals":"1","offsetY":6,"minute":"","id":"p_1789775462666","pos":"MCO","offsetX":-49,"rating":"7.9","reds":"","subOut":"","yellows":""},{"pos":"MC","offsetX":20,"goals":"","assists":"","offsetY":-33,"minute":"","yellows":"","rating":"6.8","subOut":"","reds":"","id":"p_1789775453826"},{"yellows":"","goals":"","reds":"","minute":"","pos":"ED","id":"p_1789775470223","offsetX":-1,"assists":"","subOut":"","rating":"5.9","offsetY":-29},{"reds":"","goals":"","offsetX":-17,"assists":"1","offsetY":3,"pos":"DC","minute":"","id":"p_1789775480517","yellows":"","subOut":"","rating":"6.7"},{"offsetX":2,"goals":"","reds":"","id":"p_1789775487303","assists":"","offsetY":37,"minute":"","yellows":"","pos":"EI","subOut":"","rating":"6.4"},{"pos":"0","rating":"","subOut":"","yellows":"","minute":"","offsetY":0,"assists":"","goals":"","reds":"","offsetX":0,"id":""},{"offsetX":0,"assists":"","goals":"","offsetY":0,"reds":"","minute":"","pos":"0","id":"","subOut":"","yellows":"","rating":""},{"rating":"","subOut":"","offsetY":0,"assists":"","pos":"0","offsetX":0,"minute":"","id":"","yellows":"","goals":"","reds":""},{"offsetX":0,"offsetY":0,"assists":"","reds":"","subOut":"","rating":"","pos":"0","id":"","minute":"","goals":"","yellows":""},{"id":"","yellows":"","goals":"","pos":"0","minute":"","offsetX":0,"rating":"","assists":"","subOut":"","reds":"","offsetY":0},{"offsetX":0,"id":"","offsetY":0,"assists":"","pos":"0","rating":"","subOut":"","minute":"","goals":"","reds":"","yellows":""}],"awayGoals":1,"round":8},{"formationAway":"3-4-3","round":8,"homeId":"t1","mvp":"p_1789775646388","id":"m30","awayId":"t9","homeGoals":1,"lineupAway":[{"assists":"","offsetY":-8,"minute":"","goals":"","reds":"","subOut":"","offsetX":28,"rating":"6.8","id":"p_1789775584651","yellows":"","pos":"POR"},{"yellows":"","minute":"","pos":"DEF","goals":"","rating":"6.7","subOut":"","assists":"","offsetY":12,"id":"p_1789775592282","reds":"","offsetX":57},{"offsetX":82,"offsetY":-10,"assists":"","reds":"","subOut":"","rating":"7.3","pos":"DEF","id":"p_1789775601169","minute":"","goals":"","yellows":"1"},{"pos":"DEF","yellows":"","goals":"","minute":"","offsetX":57,"id":"p_1789775621551","rating":"6.2","assists":"","subOut":"","reds":"","offsetY":-16},{"assists":"","minute":"","pos":"MD","offsetY":9,"rating":"6.9","goals":"","subOut":"","offsetX":-5,"yellows":"","id":"p_1789775662456","reds":""},{"reds":"","yellows":"","offsetX":-71,"pos":"MCO","goals":"","subOut":"","id":"p_1789777446058","rating":"5.9","offsetY":13,"minute":"","assists":""},{"subOut":"","rating":"6.8","yellows":"","minute":"","reds":"","offsetY":-58,"id":"p_1789775627460","assists":"","pos":"MC","offsetX":49,"goals":""},{"reds":"","offsetX":55,"offsetY":-27,"assists":"","id":"p_1789775646388","subOut":"","goals":"","pos":"MC","rating":"7.6","minute":"","yellows":""},{"yellows":"","minute":"","id":"p_1789775636385","subOut":"","rating":"6.2","goals":"","assists":"","reds":"","offsetY":-97,"pos":"MCO","offsetX":-70},{"yellows":"","pos":"MI","subOut":"","rating":"7.1","offsetX":-2,"reds":"","minute":"","offsetY":-90,"assists":"1","goals":"","id":"p_1789775669385"},{"rating":"7.6","id":"p_1789775654531","subOut":"","yellows":"","minute":"","pos":"DC","offsetY":0,"assists":"","offsetX":-13,"goals":"1","reds":""},{"offsetX":0,"reds":"","offsetY":0,"id":"","assists":"","subOut":"","goals":"","rating":"","pos":"0","minute":"","yellows":""},{"id":"","yellows":"","goals":"","minute":"","reds":"","offsetX":0,"subOut":"","assists":"","rating":"","pos":"0","offsetY":0},{"reds":"","goals":"","yellows":"","pos":"0","offsetX":0,"minute":"","assists":"","offsetY":0,"id":"","subOut":"","rating":""},{"yellows":"","minute":"","reds":"","goals":"","id":"","subOut":"","rating":"","assists":"","offsetY":0,"pos":"0","offsetX":0},{"pos":"0","offsetX":0,"offsetY":0,"assists":"","rating":"","subOut":"","id":"","goals":"","minute":"","reds":"","yellows":""},{"offsetY":0,"rating":"","subOut":"","assists":"","offsetX":0,"pos":"0","id":"","minute":"","reds":"","goals":"","yellows":""}],"formationHome":"4-3-3","awayGoals":1,"lineupHome":[{"pos":"POR","reds":"","yellows":"","offsetX":-28,"goals":"","rating":"6.3","subOut":"","offsetY":2,"id":"p_1789773699848","assists":"","minute":""},{"assists":"","reds":"","minute":"","offsetY":-5,"goals":"","subOut":"","offsetX":-16,"rating":"6.8","pos":"LI","yellows":"","id":"p_1789773755947"},{"subOut":"","rating":"7.5","yellows":"","minute":"","id":"p_1789773733507","reds":"","offsetY":-12,"assists":"","pos":"DEF","offsetX":-77,"goals":""},{"yellows":"","minute":"","reds":"","goals":"","id":"p_1789773724813","subOut":"","rating":"6.8","assists":"","offsetY":-1,"pos":"DEF","offsetX":-80},{"reds":"","assists":"","minute":"","goals":"","offsetY":8,"offsetX":-28,"subOut":"","rating":"6.2","id":"p_1789773765743","yellows":"","pos":"LD"},{"id":"p_1789773779792","offsetX":-48,"assists":"","offsetY":65,"goals":"","minute":"","reds":"","subOut":"","yellows":"","rating":"7.2","pos":"MC"},{"offsetX":33,"pos":"MCO","reds":"","offsetY":0,"assists":"","goals":"","id":"p_1789773772738","rating":"6.4","subOut":"","minute":"","yellows":""},{"assists":"1","minute":"","pos":"MC","offsetY":-50,"goals":"","rating":"7.4","subOut":"","offsetX":-51,"yellows":"","id":"p_1789773786885","reds":""},{"assists":"","reds":"","offsetY":-21,"minute":"","goals":"","offsetX":-6,"subOut":"","rating":"6.2","pos":"EI","yellows":"","id":"p_1789773801135"},{"offsetX":12,"offsetY":1,"assists":"","reds":"","subOut":"","id":"p_1789773794611","rating":"7.3","pos":"DC","minute":"","goals":"1","yellows":""},{"reds":"","offsetY":24,"subOut":"","rating":"6.6","assists":"","offsetX":-8,"minute":"","pos":"ED","goals":"","id":"p_1789773741881","yellows":""},{"assists":"","goals":"","offsetY":0,"minute":"","pos":"0","id":"","rating":"","offsetX":0,"reds":"","subOut":"","yellows":""},{"pos":"0","reds":"","yellows":"","goals":"","offsetX":0,"rating":"","subOut":"","offsetY":0,"id":"","minute":"","assists":""},{"goals":"","pos":"0","yellows":"","minute":"","reds":"","rating":"","subOut":"","assists":"","offsetY":0,"offsetX":0,"id":""},{"assists":"","minute":"","offsetY":0,"subOut":"","rating":"","goals":"","offsetX":0,"reds":"","yellows":"","pos":"0","id":""},{"reds":"","assists":"","minute":"","goals":"","offsetY":0,"offsetX":0,"subOut":"","rating":"","id":"","yellows":"","pos":"0"},{"assists":"","offsetY":0,"minute":"","reds":"","goals":"","id":"","offsetX":0,"subOut":"","rating":"","yellows":"","pos":"0"}]},{"round":8,"homeId":"t3","mvp":"p_1789774120097","id":"m31","awayId":"t5","homeGoals":1,"formationHome":"4-5-1","lineupAway":[{"id":"p_1789774845324","pos":"POR","rating":"6.3","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":23,"offsetY":3},{"id":"p_1789774872895","pos":"LD","rating":"7.0","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":20,"offsetY":-11},{"id":"p_1789774864561","pos":"DEF","rating":"7.5","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":80,"offsetY":1},{"id":"p_1789774855109","pos":"DEF","rating":"6.9","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":80,"offsetY":0},{"id":"p_1789774879200","pos":"LI","rating":"6.2","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":17,"offsetY":17},{"id":"p_1789774897178","pos":"MC","rating":"7.3","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":47,"offsetY":49},{"id":"p_1789774903802","pos":"MCO","rating":"7.7","minute":"","subOut":"","goals":"","assists":"1","yellows":"","reds":"","offsetX":-35,"offsetY":0},{"id":"p_1789776991799","pos":"MC","rating":"7.8","minute":"","subOut":"","goals":"1","assists":"","yellows":"","reds":"","offsetX":45,"offsetY":-47},{"id":"p_1789774890194","pos":"ED","rating":"6.5","minute":"","subOut":"","goals":"","assists":"1","yellows":"","reds":"","offsetX":1,"offsetY":-36},{"id":"p_1789774920173","pos":"DC","rating":"7.8","minute":"","subOut":"","goals":"1","assists":"","yellows":"","reds":"","offsetX":-18,"offsetY":-3},{"id":"p_1789774926829","pos":"EI","rating":"6.3","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":2,"offsetY":37},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0}],"formationAway":"4-3-3","awayGoals":2,"lineupHome":[{"id":"p_1789774078106","pos":"POR","rating":"4.4","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-23,"offsetY":3},{"id":"p_1789775962891","pos":"LI","rating":"7.4","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-33,"offsetY":-15},{"id":"p_1789774085024","pos":"DEF","rating":"8.0","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-79,"offsetY":-15},{"id":"p_1789774095752","pos":"DEF","rating":"7.8","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-80,"offsetY":14},{"id":"p_1789774105748","pos":"LD","rating":"6.0","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-40,"offsetY":13},{"id":"p_1789774172060","pos":"MI","rating":"6.3","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":7,"offsetY":5},{"id":"p_1789774132131","pos":"MCO","rating":"6.1","minute":"","subOut":"","goals":"","assists":"1","yellows":"","reds":"","offsetX":63,"offsetY":-4},{"id":"p_1789774120097","pos":"MC","rating":"8.2","minute":"","subOut":"","goals":"1","assists":"","yellows":"","reds":"","offsetX":-44,"offsetY":-5},{"id":"p_1789774126201","pos":"MCO","rating":"7.1","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":62,"offsetY":-18},{"id":"p_1789774113394","pos":"MD","rating":"7.1","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":3,"offsetY":-18},{"id":"p_1789774140350","pos":"DC","rating":"5.9","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":9,"offsetY":-1},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0}]},{"awayId":"t4","id":"m32","round":8,"homeGoals":null,"homeId":"t7","awayGoals":null},{"id":"m33","awayId":"t1","round":9,"awayGoals":null,"homeId":"t6","homeGoals":null},{"homeGoals":3,"id":"m34","lineupAway":[{"id":"p_1789774078106","pos":"POR","rating":"4.4","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":7,"offsetY":1},{"id":"p_1789774105748","pos":"LD","rating":"6.1","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":4,"offsetY":-6},{"id":"p_1789774085024","pos":"DEF","rating":"6.7","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":53,"offsetY":-8},{"id":"p_1789774095752","pos":"DEF","rating":"6.6","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":58,"offsetY":-1},{"id":"p_1789775962891","pos":"LI","rating":"6.8","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":17,"offsetY":11},{"id":"p_1789774113394","pos":"MD","rating":"6.2","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":6,"offsetY":0},{"id":"p_1789774126201","pos":"MCO","rating":"6.6","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-68,"offsetY":8},{"id":"p_1789774120097","pos":"MC","rating":"6.2","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":42,"offsetY":0},{"id":"p_1789774132131","pos":"MCO","rating":"6.3","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-64,"offsetY":-14},{"id":"p_1789774172060","pos":"MI","rating":"6.3","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":13,"offsetY":1},{"id":"p_1789774140350","pos":"DC","rating":"5.8","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-21,"offsetY":-1},{"id":"p_1789775945209","pos":"0","rating":"5.9","minute":"54","subOut":"Neco Williams","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"p_1789774164647","pos":"0","rating":"6.5","minute":"62","subOut":"Laurienté","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"p_1789775969012","pos":"0","rating":"6.7","minute":"62","subOut":"Tielemans","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0}],"lineupHome":[{"id":"p_1789775412094","pos":"POR","rating":"6.9","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-29,"offsetY":1},{"id":"p_1789775447231","pos":"LI","rating":"6.5","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-48,"offsetY":-14},{"id":"p_1789775420557","pos":"DEF","rating":"6.8","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-85,"offsetY":-4},{"id":"p_1789777328229","pos":"DEF","rating":"6.9","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-83,"offsetY":1},{"id":"p_1789775438389","pos":"LD","rating":"7.0","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-46,"offsetY":6},{"id":"p_1789775453826","pos":"MC","rating":"7.5","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-52,"offsetY":48},{"id":"p_1789775462666","pos":"MCO","rating":"8.2","minute":"","subOut":"","goals":"","assists":"2","yellows":"","reds":"","offsetX":28,"offsetY":0},{"id":"p_1789777342145","pos":"MC","rating":"7.1","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-44,"offsetY":-43},{"id":"p_1789775487303","pos":"EI","rating":"7.6","minute":"","subOut":"","goals":"","assists":"1","yellows":"","reds":"","offsetX":-1,"offsetY":-34},{"id":"p_1789775480517","pos":"DC","rating":"10","minute":"","subOut":"","goals":"3","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"p_1789775470223","pos":"ED","rating":"6.5","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":2,"offsetY":23},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0}],"formationAway":"4-5-1","awayId":"t3","awayGoals":0,"round":9,"mvp":"p_1789775480517","homeId":"t8","formationHome":"4-3-3"},{"round":9,"lineupAway":[{"offsetX":25,"pos":"POR","reds":"","offsetY":-2,"assists":"","goals":"","rating":"7.4","id":"p_1789775231868","subOut":"","yellows":"","minute":""},{"offsetX":49,"offsetY":22,"id":"p_1789775247612","assists":"","subOut":"","rating":"7.9","reds":"","minute":"","pos":"DEF","yellows":"","goals":""},{"rating":"7.9","subOut":"","offsetY":-1,"assists":"","pos":"DEF","minute":"","offsetX":81,"id":"p_1789775261127","yellows":"","reds":"","goals":""},{"id":"p_1789775238164","offsetX":57,"assists":"","goals":"","pos":"DEF","offsetY":-1,"minute":"","yellows":"","rating":"6.3","subOut":"","reds":""},{"rating":"6.5","subOut":"","yellows":"","pos":"MD","id":"p_1789775296339","minute":"","offsetY":0,"assists":"","offsetX":0,"goals":"","reds":""},{"id":"p_1789775267243","rating":"6.4","subOut":"","yellows":"","minute":"","pos":"MCO","offsetY":17,"assists":"","goals":"1","offsetX":-74,"reds":""},{"subOut":"","rating":"7.9","yellows":"","minute":"","id":"p_1789775282335","offsetY":-53,"assists":"","reds":"","offsetX":50,"pos":"MC","goals":""},{"offsetX":55,"assists":"","goals":"","offsetY":-24,"minute":"","pos":"MC","reds":"","yellows":"","subOut":"","id":"p_1789775272926","rating":"6.6"},{"goals":"","offsetX":-71,"pos":"MCO","assists":"","id":"p_1789775306911","offsetY":-94,"reds":"","minute":"","yellows":"","rating":"6.4","subOut":""},{"reds":"","subOut":"","yellows":"","rating":"6.5","minute":"","id":"p_1789775254757","offsetY":-86,"goals":"","pos":"MI","assists":"","offsetX":3},{"id":"p_1789775288010","yellows":"","subOut":"","rating":"7.6","offsetX":-20,"reds":"","minute":"","offsetY":0,"pos":"DC","assists":"1","goals":""},{"goals":"","yellows":"","id":"","minute":"","pos":"0","reds":"","rating":"","subOut":"","assists":"","offsetY":0,"offsetX":0},{"goals":"","assists":"","offsetY":0,"minute":"","pos":"0","reds":"","rating":"","offsetX":0,"subOut":"","yellows":"","id":""},{"pos":"0","rating":"","subOut":"","yellows":"","reds":"","minute":"","offsetY":0,"goals":"","assists":"","id":"","offsetX":0},{"id":"","yellows":"","subOut":"","offsetX":0,"rating":"","reds":"","minute":"","offsetY":0,"assists":"","pos":"0","goals":""},{"offsetY":0,"id":"","subOut":"","reds":"","rating":"","assists":"","offsetX":0,"minute":"","yellows":"","goals":"","pos":"0"},{"subOut":"","rating":"","yellows":"","id":"","minute":"","offsetY":0,"assists":"","reds":"","offsetX":0,"pos":"0","goals":""}],"formationHome":"4-3-3","lineupHome":[{"subOut":"","rating":"5.7","yellows":"","minute":"","reds":"","offsetY":-2,"pos":"POR","id":"p_1789775584651","assists":"","offsetX":-26,"goals":""},{"offsetX":-31,"assists":"","goals":"","offsetY":-9,"minute":"","reds":"","pos":"LI","yellows":"","subOut":"","rating":"6.8","id":"p_1789775601169"},{"yellows":"","goals":"","id":"p_1789775592282","minute":"","reds":"","rating":"6.9","pos":"DEF","subOut":"","assists":"","offsetY":-4,"offsetX":-82},{"assists":"","minute":"","offsetY":-3,"id":"p_1789775611378","rating":"7.3","pos":"DEF","subOut":"","goals":"","offsetX":-83,"yellows":"","reds":""},{"offsetX":-29,"reds":"","offsetY":17,"assists":"","goals":"","subOut":"","pos":"LD","id":"p_1789775621551","rating":"7.8","minute":"","yellows":""},{"minute":"","yellows":"","subOut":"","rating":"6.3","goals":"","assists":"","reds":"","pos":"MC","id":"p_1789777446058","offsetY":52,"offsetX":-14},{"rating":"7.3","subOut":"","offsetY":1,"assists":"","pos":"MCD","offsetX":-91,"id":"p_1789775627460","minute":"","yellows":"","goals":"","reds":""},{"goals":"","assists":"","pos":"MC","offsetY":-41,"minute":"","reds":"","rating":"6.9","offsetX":-10,"subOut":"","yellows":"","id":"p_1789775636385"},{"yellows":"","goals":"","minute":"","id":"p_1789775669385","reds":"","pos":"EI","rating":"6.0","subOut":"","assists":"","offsetY":-28,"offsetX":-13},{"goals":"","offsetX":9,"pos":"DC","reds":"","assists":"","offsetY":0,"id":"p_1789775654531","minute":"","yellows":"","rating":"5.7","subOut":""},{"pos":"ED","goals":"","yellows":"","minute":"","id":"p_1789775662456","offsetX":-10,"reds":"","rating":"6.3","assists":"","subOut":"","offsetY":29},{"offsetX":0,"assists":"","goals":"","offsetY":0,"id":"p_1789775646388","minute":"45","reds":"","subOut":"Zubimendi","pos":"0","yellows":"","rating":""},{"assists":"","minute":"","id":"","offsetY":0,"rating":"","goals":"","subOut":"","pos":"0","offsetX":0,"yellows":"","reds":""},{"id":"","assists":"","goals":"","offsetY":0,"minute":"","offsetX":0,"rating":"","reds":"","pos":"0","subOut":"","yellows":""},{"assists":"","minute":"","offsetY":0,"pos":"0","rating":"","goals":"","subOut":"","offsetX":0,"id":"","yellows":"","reds":""},{"assists":"","minute":"","pos":"0","offsetY":0,"rating":"","goals":"","subOut":"","offsetX":0,"yellows":"","reds":"","id":""},{"reds":"","assists":"","goals":"","offsetY":0,"minute":"","offsetX":0,"subOut":"","rating":"","id":"","yellows":"","pos":"0"}],"mvp":"p_1789775247612","homeGoals":0,"homeId":"t9","formationAway":"3-4-3","id":"m35","awayId":"t7","awayGoals":1},{"awayGoals":0,"round":9,"formationHome":"4-3-3","homeGoals":6,"homeId":"t5","id":"m36","lineupAway":[{"id":"p_1789774602498","pos":"POR","rating":"4.0","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":17,"offsetY":-2},{"id":"p_1789776628109","pos":"LD","rating":"5.9","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":15,"offsetY":-2},{"id":"p_1789774626175","pos":"DEF","rating":"7.4","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":64,"offsetY":-3},{"id":"p_1789774614344","pos":"DEF","rating":"8.7","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":62,"offsetY":8},{"id":"p_1789774667919","pos":"LI","rating":"6.0","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":21,"offsetY":13},{"id":"p_1789774674662","pos":"MC","rating":"6.6","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":40},{"id":"p_1789774687786","pos":"MCD","rating":"6.8","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":65,"offsetY":3},{"id":"p_1789774681709","pos":"MC","rating":"5.7","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":5,"offsetY":-41},{"id":"p_1789774712827","pos":"ED","rating":"5.6","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-4,"offsetY":-21},{"id":"p_1789774694610","pos":"DC","rating":"6.1","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-18,"offsetY":2},{"id":"p_1789774648964","pos":"EI","rating":"5.5","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":7,"offsetY":27},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0}],"lineupHome":[{"id":"p_1789774845324","pos":"POR","rating":"6.2","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-26,"offsetY":4},{"id":"p_1789774879200","pos":"LI","rating":"6.7","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-41,"offsetY":-14},{"id":"p_1789774855109","pos":"DEF","rating":"6.5","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-73,"offsetY":-7},{"id":"p_1789774864561","pos":"DEF","rating":"7.1","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-66,"offsetY":2},{"id":"p_1789774872895","pos":"LD","rating":"7.3","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-33,"offsetY":14},{"id":"p_1789774897178","pos":"MC","rating":"7.4","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-50,"offsetY":63},{"id":"p_1789774903802","pos":"MCO","rating":"8.0","minute":"","subOut":"","goals":"1","assists":"","yellows":"","reds":"","offsetX":29,"offsetY":1},{"id":"p_1789776991799","pos":"MC","rating":"7.5","minute":"","subOut":"","goals":"1","assists":"","yellows":"","reds":"","offsetX":-50,"offsetY":-49},{"id":"p_1789774926829","pos":"EI","rating":"6.4","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":1,"offsetY":-23},{"id":"p_1789774920173","pos":"DC","rating":"10","minute":"","subOut":"","goals":"4","assists":"1","yellows":"","reds":"","offsetX":5,"offsetY":-1},{"id":"p_1789774890194","pos":"ED","rating":"8.0","minute":"","subOut":"","goals":"","assists":"2","yellows":"","reds":"","offsetX":1,"offsetY":17},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0}],"formationAway":"4-3-3","mvp":"p_1789774920173","awayId":"t4"},{"homeGoals":0,"mvp":"p_1789758716065","formationAway":"4-2-3-1","lineupAway":[{"offsetX":22,"pos":"POR","offsetY":-8,"assists":"","rating":"6.8","id":"p_1789758556104","subOut":"","goals":"","reds":"","minute":"","yellows":""},{"pos":"LD","goals":"","assists":"","offsetY":3,"minute":"","reds":"","rating":"6.5","offsetX":22,"subOut":"","yellows":"","id":"p_1789758637752"},{"offsetX":76,"assists":"","goals":"","offsetY":-3,"pos":"DEF","minute":"","reds":"","yellows":"","subOut":"","rating":"6.8","id":"p_1789758579203"},{"pos":"DEF","offsetX":77,"offsetY":2,"assists":"","rating":"6.7","subOut":"","goals":"","minute":"","reds":"","id":"p_1789775839120","yellows":""},{"yellows":"","id":"p_1789758567289","goals":"","minute":"","reds":"","offsetX":27,"pos":"LI","assists":"","subOut":"","rating":"7.3","offsetY":2},{"offsetX":-15,"id":"p_1789758622148","offsetY":2,"assists":"","subOut":"","rating":"6.4","reds":"","minute":"","yellows":"","goals":"","pos":"MD"},{"goals":"","offsetX":79,"pos":"MCD","assists":"","offsetY":20,"id":"p_1789758676351","reds":"","minute":"","yellows":"","rating":"7.7","subOut":""},{"offsetY":-6,"subOut":"","assists":"","rating":"6.1","reds":"","id":"p_1789758655992","offsetX":-65,"minute":"","yellows":"1","goals":"","pos":"MCO"},{"offsetX":79,"pos":"MCD","offsetY":-32,"reds":"","assists":"","goals":"","rating":"7.3","subOut":"","id":"p_1789775845294","yellows":"","minute":""},{"pos":"MI","yellows":"","rating":"7.4","subOut":"","offsetX":-17,"id":"p_1789758646366","reds":"","goals":"","minute":"","offsetY":-20,"assists":"1"},{"offsetX":-18,"goals":"1","reds":"","id":"p_1789758716065","assists":"","offsetY":0,"minute":"","yellows":"","pos":"DC","subOut":"","rating":"7.9"},{"offsetX":0,"pos":"0","offsetY":0,"assists":"","id":"","reds":"","goals":"","rating":"","subOut":"","yellows":"","minute":""},{"assists":"","minute":"","id":"","offsetY":0,"subOut":"","rating":"","goals":"","offsetX":0,"yellows":"","reds":"","pos":"0"},{"offsetY":0,"pos":"0","rating":"","subOut":"","assists":"","offsetX":0,"reds":"","minute":"","goals":"","yellows":"","id":""},{"subOut":"","id":"","rating":"","offsetY":0,"assists":"","minute":"","offsetX":0,"yellows":"","reds":"","pos":"0","goals":""},{"reds":"","subOut":"","rating":"","yellows":"","minute":"","offsetY":0,"id":"","pos":"0","goals":"","assists":"","offsetX":0},{"offsetX":0,"reds":"","id":"","offsetY":0,"assists":"","subOut":"","rating":"","goals":"","minute":"","pos":"0","yellows":""}],"lineupHome":[{"goals":"","offsetX":-29,"id":"p_1789774078106","pos":"POR","assists":"","offsetY":4,"reds":"","minute":"","yellows":"","rating":"5.7","subOut":""},{"offsetX":-37,"pos":"LI","offsetY":-12,"assists":"","rating":"6.9","id":"p_1789775962891","subOut":"","reds":"","goals":"","minute":"","yellows":""},{"goals":"","pos":"DEF","assists":"","offsetY":-14,"minute":"","reds":"","offsetX":-84,"rating":"7.5","subOut":"","yellows":"","id":"p_1789774085024"},{"offsetX":-83,"pos":"DEF","offsetY":-4,"assists":"","rating":"7.2","subOut":"","id":"p_1789774095752","reds":"","goals":"","minute":"","yellows":""},{"minute":"","assists":"","id":"p_1789774105748","offsetY":4,"subOut":"","rating":"5.7","goals":"","offsetX":-44,"yellows":"","reds":"","pos":"LD"},{"reds":"","goals":"","yellows":"","id":"p_1789774172060","offsetX":-3,"minute":"","pos":"MI","assists":"","subOut":"","offsetY":10,"rating":"6.7"},{"offsetX":-89,"assists":"","goals":"","offsetY":24,"reds":"","minute":"","id":"p_1789774120097","pos":"MCD","yellows":"","subOut":"","rating":"6.3"},{"offsetY":-7,"id":"p_1789774126201","rating":"7.1","assists":"","subOut":"","offsetX":59,"reds":"","minute":"","pos":"MCO","goals":"","yellows":""},{"subOut":"","rating":"7.3","offsetY":-33,"assists":"","minute":"","offsetX":-93,"reds":"","pos":"MCD","yellows":"","id":"p_1789774132131","goals":""},{"goals":"","id":"p_1789774113394","offsetX":-4,"assists":"","offsetY":-14,"reds":"","pos":"MD","minute":"","yellows":"","rating":"6.7","subOut":""},{"reds":"","id":"p_1789774140350","yellows":"","offsetX":18,"subOut":"","goals":"","rating":"6.1","offsetY":8,"pos":"DC","minute":"","assists":""},{"offsetX":0,"id":"p_1789774164647","reds":"","offsetY":0,"assists":"","subOut":"Dybala","rating":"6.1","goals":"","minute":"55","yellows":"","pos":"0"},{"offsetX":0,"assists":"","goals":"","offsetY":0,"id":"p_1789775969012","minute":"55","reds":"","pos":"0","yellows":"","subOut":"Tielemans","rating":"6.2"},{"id":"","yellows":"","goals":"","pos":"0","minute":"","offsetX":0,"assists":"","rating":"","subOut":"","reds":"","offsetY":0},{"reds":"","subOut":"","rating":"","yellows":"","minute":"","offsetY":0,"id":"","goals":"","pos":"0","assists":"","offsetX":0},{"pos":"0","rating":"","subOut":"","yellows":"","reds":"","minute":"","goals":"","offsetY":0,"assists":"","offsetX":0,"id":""},{"reds":"","id":"","yellows":"","offsetX":0,"subOut":"","rating":"","goals":"","offsetY":0,"pos":"0","minute":"","assists":""}],"round":10,"id":"m37","formationHome":"4-2-3-1","awayGoals":1,"homeId":"t3","awayId":"t2"},{"homeId":"t7","id":"m38","homeGoals":null,"awayId":"t6","awayGoals":null,"round":10},{"awayId":"t8","id":"m39","homeGoals":null,"homeId":"t4","round":10,"awayGoals":null},{"homeGoals":8,"formationHome":"4-3-3","mvp":"p_1789774920173","awayGoals":1,"id":"m40","awayId":"t9","lineupAway":[{"id":"p_1789775584651","pos":"POR","rating":"4.0","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":16,"offsetY":-2},{"id":"p_1789775621551","pos":"LD","rating":"6.2","minute":"","subOut":"","goals":"","assists":"","yellows":"1","reds":"","offsetX":2,"offsetY":-11},{"id":"p_1789775592282","pos":"DEF","rating":"6.6","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":66,"offsetY":-9},{"id":"p_1789775611378","pos":"DEF","rating":"7.1","minute":"","subOut":"","goals":"","assists":"","yellows":"1","reds":"","offsetX":72,"offsetY":9},{"id":"p_1789775601169","pos":"LI","rating":"6.0","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":15,"offsetY":23},{"id":"p_1789775662456","pos":"MCO","rating":"6.0","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-59,"offsetY":268},{"id":"p_1789775627460","pos":"MCD","rating":"6.5","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":86,"offsetY":18},{"id":"p_1789777446058","pos":"MCO","rating":"6.5","minute":"","subOut":"","goals":"","assists":"1","yellows":"","reds":"","offsetX":-64,"offsetY":-7},{"id":"p_1789775646388","pos":"MCD","rating":"6.4","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":85,"offsetY":-18},{"id":"p_1789775636385","pos":"MCO","rating":"7.2","minute":"","subOut":"","goals":"1","assists":"","yellows":"","reds":"","offsetX":-64,"offsetY":-284},{"id":"p_1789777453788","pos":"DC","rating":"5.9","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-19,"offsetY":1},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0}],"lineupHome":[{"id":"p_1789774845324","pos":"POR","rating":"5.1","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-24,"offsetY":8},{"id":"p_1789774879200","pos":"LI","rating":"6.8","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-38,"offsetY":-7},{"id":"p_1789774855109","pos":"DEF","rating":"7.0","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-79,"offsetY":-11},{"id":"p_1789774864561","pos":"DEF","rating":"7.6","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-83,"offsetY":6},{"id":"p_1789774872895","pos":"LD","rating":"7.0","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-34,"offsetY":20},{"id":"p_1789774897178","pos":"MC","rating":"8.1","minute":"","subOut":"","goals":"1","assists":"1","yellows":"","reds":"","offsetX":-52,"offsetY":57},{"id":"p_1789774903802","pos":"MCO","rating":"9.4","minute":"","subOut":"","goals":"1","assists":"3","yellows":"","reds":"","offsetX":38,"offsetY":7},{"id":"p_1789776991799","pos":"MC","rating":"7.5","minute":"","subOut":"","goals":"","assists":"1","yellows":"","reds":"","offsetX":-55,"offsetY":-49},{"id":"p_1789774926829","pos":"EI","rating":"6.5","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-7,"offsetY":-24},{"id":"p_1789774920173","pos":"DC","rating":"10.0","minute":"","subOut":"","goals":"6","assists":"1","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"p_1789774890194","pos":"ED","rating":"7.3","minute":"","subOut":"","goals":"","assists":"1","yellows":"","reds":"","offsetX":-6,"offsetY":34},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0}],"round":10,"formationAway":"4-2-3-1","homeId":"t5"},{"homeId":"t1","id":"m41","round":11,"lineupHome":[{"id":"p_1789773699848","pos":"POR","rating":"5.3","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-25,"offsetY":-2},{"id":"p_1789773755947","pos":"LI","rating":"6.2","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-29,"offsetY":-3},{"id":"p_1789773733507","pos":"DEF","rating":"7.8","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-77,"offsetY":-12},{"id":"p_1789773724813","pos":"DEF","rating":"8.9","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-80,"offsetY":-10},{"id":"p_1789773765743","pos":"LD","rating":"7.3","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-40,"offsetY":-3},{"id":"p_1789773786885","pos":"MC","rating":"6.7","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-51,"offsetY":62},{"id":"p_1789773772738","pos":"MCO","rating":"7.1","minute":"","subOut":"","goals":"","assists":"1","yellows":"","reds":"","offsetX":33,"offsetY":-4},{"id":"p_1789773779792","pos":"MC","rating":"7.3","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-53,"offsetY":-52},{"id":"p_1789773801135","pos":"EI","rating":"6.2","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-6,"offsetY":-20},{"id":"p_1789773794611","pos":"DC","rating":"5.7","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":17,"offsetY":2},{"id":"p_1789773741881","pos":"ED","rating":"6.7","minute":"","subOut":"","goals":"1","assists":"","yellows":"","reds":"","offsetX":-10,"offsetY":18},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0}],"awayId":"t7","awayGoals":2,"lineupAway":[{"id":"p_1789775231868","pos":"POR","rating":"6.0","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":31,"offsetY":4},{"id":"p_1789775247612","pos":"DEF","rating":"6.7","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":56,"offsetY":23},{"id":"p_1789775261127","pos":"DEF","rating":"7.4","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":86,"offsetY":6},{"id":"p_1789775238164","pos":"DEF","rating":"6.6","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":58,"offsetY":-8},{"id":"p_1789775296339","pos":"MD","rating":"6.5","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":25,"offsetY":1},{"id":"p_1789775267243","pos":"MCO","rating":"5.7","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-65,"offsetY":13},{"id":"p_1789775282335","pos":"MC","rating":"7.7","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":60,"offsetY":-64},{"id":"p_1789775272926","pos":"MC","rating":"7.0","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":60,"offsetY":-38},{"id":"p_1789775306911","pos":"MCO","rating":"7.6","minute":"","subOut":"","goals":"","assists":"2","yellows":"","reds":"","offsetX":-65,"offsetY":-97},{"id":"p_1789775254757","pos":"MI","rating":"7.0","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":18,"offsetY":-90},{"id":"p_1789775288010","pos":"DC","rating":"9.0","minute":"","subOut":"","goals":"2","assists":"","yellows":"","reds":"","offsetX":-26,"offsetY":-1},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0}],"formationHome":"4-3-3","mvp":"p_1789775288010","formationAway":"3-4-3","homeGoals":1},{"homeId":"t2","awayGoals":0,"homeGoals":6,"id":"m42","awayId":"t4","round":11,"lineupHome":[{"id":"p_1789758556104","pos":"POR","rating":"6.1","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-27,"offsetY":4},{"id":"p_1789758567289","pos":"LI","rating":"6.4","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-42,"offsetY":-4},{"id":"p_1789775839120","pos":"DEF","rating":"7.1","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-82,"offsetY":1},{"id":"p_1789758579203","pos":"DEF","rating":"5.8","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-81,"offsetY":5},{"id":"p_1789758622148","pos":"LD","rating":"8.1","minute":"","subOut":"","goals":"","assists":"2","yellows":"","reds":"","offsetX":-45,"offsetY":11},{"id":"p_1789758646366","pos":"MI","rating":"10","minute":"","subOut":"","goals":"2","assists":"","yellows":"","reds":"","offsetX":14,"offsetY":8},{"id":"p_1789775845294","pos":"MC","rating":"6.7","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-23,"offsetY":24},{"id":"p_1789758676351","pos":"MCD","rating":"6.9","minute":"","subOut":"","goals":"","assists":"1","yellows":"","reds":"","offsetX":-106,"offsetY":-3},{"id":"p_1789758655992","pos":"MC","rating":"8.9","minute":"","subOut":"","goals":"","assists":"3","yellows":"","reds":"","offsetX":-25,"offsetY":-30},{"id":"p_1789758637752","pos":"MD","rating":"7.5","minute":"","subOut":"","goals":"1","assists":"","yellows":"","reds":"","offsetX":23,"offsetY":-15},{"id":"p_1789758716065","pos":"DC","rating":"10","minute":"","subOut":"","goals":"3","assists":"","yellows":"","reds":"","offsetX":7,"offsetY":1},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0}],"lineupAway":[{"id":"p_1789774602498","pos":"POR","rating":"4.0","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":21,"offsetY":1},{"id":"p_1789776628109","pos":"LD","rating":"5.4","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":12,"offsetY":-1},{"id":"p_1789774626175","pos":"DEF","rating":"6.5","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":52,"offsetY":-2},{"id":"p_1789774614344","pos":"DEF","rating":"7.2","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":90,"offsetY":-1},{"id":"p_1789774687786","pos":"DEF","rating":"7.3","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":53,"offsetY":-6},{"id":"p_1789774667919","pos":"LI","rating":"6.4","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":36,"offsetY":0},{"id":"p_1789774712827","pos":"MD","rating":"5.5","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-34,"offsetY":-5},{"id":"p_1789774674662","pos":"MC","rating":"5.9","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":32,"offsetY":-2},{"id":"p_1789774681709","pos":"MC","rating":"5.6","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":35,"offsetY":10},{"id":"p_1789774648964","pos":"MI","rating":"5.8","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-24,"offsetY":12},{"id":"p_1789774694610","pos":"DC","rating":"5.9","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-26,"offsetY":3},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0}],"formationHome":"4-5-1","formationAway":"5-4-1","mvp":"p_1789758716065"},{"formationAway":"4-3-3","mvp":"p_1789777120874","homeId":"t6","round":11,"homeGoals":6,"id":"m43","awayId":"t5","formationHome":"4-2-3-1","lineupAway":[{"id":"p_1789774845324","pos":"POR","rating":"4.0","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":26,"offsetY":5},{"id":"p_1789774872895","pos":"LD","rating":"8.7","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":5,"offsetY":-12},{"id":"p_1789774855109","pos":"DEF","rating":"7.1","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":71,"offsetY":2},{"id":"p_1789774864561","pos":"DEF","rating":"7.6","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":70,"offsetY":9},{"id":"p_1789774879200","pos":"LI","rating":"7.1","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":18,"offsetY":15},{"id":"p_1789774897178","pos":"MC","rating":"8.2","minute":"","subOut":"","goals":"1","assists":"","yellows":"","reds":"","offsetX":36,"offsetY":63},{"id":"p_1789774903802","pos":"MCO","rating":"6.7","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-43,"offsetY":6},{"id":"p_1789776991799","pos":"MC","rating":"6.7","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":31,"offsetY":-53},{"id":"p_1789774890194","pos":"ED","rating":"5.7","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-5,"offsetY":-17},{"id":"p_1789774920173","pos":"DC","rating":"6.6","minute":"","subOut":"","goals":"","assists":"1","yellows":"","reds":"","offsetX":-9,"offsetY":2},{"id":"p_1789774926829","pos":"EI","rating":"6.1","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-1,"offsetY":23},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0}],"lineupHome":[{"id":"p_1789775018408","pos":"POR","rating":"6.8","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-28,"offsetY":6},{"id":"p_1789775066982","pos":"LI","rating":"7.5","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-37,"offsetY":-9},{"id":"p_1789775048962","pos":"DEF","rating":"7.0","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-88,"offsetY":-2},{"id":"p_1789775039411","pos":"DEF","rating":"7.6","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-88,"offsetY":9},{"id":"p_1789775059509","pos":"LD","rating":"5.6","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-45,"offsetY":20},{"id":"p_1789775087509","pos":"MI","rating":"8.9","minute":"","subOut":"","goals":"2","assists":"","yellows":"","reds":"","offsetX":6,"offsetY":-2},{"id":"p_1789775025113","pos":"MCD","rating":"5.9","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-86,"offsetY":27},{"id":"p_1789775078995","pos":"MCO","rating":"8.7","minute":"","subOut":"","goals":"1","assists":"2","yellows":"","reds":"","offsetX":65,"offsetY":0},{"id":"p_1789775073065","pos":"MCD","rating":"7.6","minute":"","subOut":"","goals":"","assists":"2","yellows":"","reds":"","offsetX":-85,"offsetY":-26},{"id":"p_1789775107003","pos":"MD","rating":"6.1","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":2,"offsetY":-7},{"id":"p_1789775096290","pos":"DC","rating":"7.6","minute":"","subOut":"","goals":"1","assists":"","yellows":"","reds":"","offsetX":25,"offsetY":7},{"id":"p_1789777120874","pos":"0","rating":"10","minute":"45","subOut":"C. Ronaldo","goals":"2","assists":"1","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"p_1789777103078","pos":"0","rating":"6.7","minute":"45","subOut":"De Frutos","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"p_1789777113524","pos":"0","rating":"9.1","minute":"45","subOut":"Emre Can","goals":"","assists":"1","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0}],"awayGoals":1},{"awayGoals":1,"homeId":"t8","formationHome":"4-3-3","awayId":"t9","id":"m44","round":11,"mvp":"p_1789775480517","formationAway":"4-3-3","lineupHome":[{"id":"p_1789775412094","pos":"POR","rating":"5.8","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-17,"offsetY":4},{"id":"p_1789775447231","pos":"LI","rating":"7.1","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-26,"offsetY":-13},{"id":"p_1789775428209","pos":"DEF","rating":"9.2","minute":"","subOut":"","goals":"","assists":"2","yellows":"","reds":"","offsetX":-63,"offsetY":-2},{"id":"p_1789777328229","pos":"DEF","rating":"7.4","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-60,"offsetY":3},{"id":"p_1789775438389","pos":"LD","rating":"5.5","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-28,"offsetY":15},{"id":"p_1789775453826","pos":"MC","rating":"8.2","minute":"","subOut":"","goals":"","assists":"2","yellows":"","reds":"","offsetX":-37,"offsetY":44},{"id":"p_1789775462666","pos":"MCO","rating":"8.3","minute":"","subOut":"","goals":"1","assists":"","yellows":"","reds":"","offsetX":38,"offsetY":4},{"id":"p_1789777342145","pos":"MC","rating":"8.5","minute":"","subOut":"","goals":"","assists":"1","yellows":"","reds":"","offsetX":-34,"offsetY":-55},{"id":"p_1789775487303","pos":"EI","rating":"7.4","minute":"","subOut":"","goals":"","assists":"1","yellows":"","reds":"","offsetX":3,"offsetY":-26},{"id":"p_1789775480517","pos":"DC","rating":"10.0","minute":"","subOut":"","goals":"4","assists":"2","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"p_1789775470223","pos":"ED","rating":"8.5","minute":"","subOut":"","goals":"2","assists":"","yellows":"","reds":"","offsetX":-7,"offsetY":35},{"id":"p_1789775494837","pos":"0","rating":"","minute":"78","subOut":"Rashford","goals":"1","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"p_1789777356393","pos":"0","rating":"","minute":"78","subOut":"Lautaro Martinez","goals":"1","assists":"1","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"p_1789777350005","pos":"0","rating":"","minute":"78","subOut":"F. Wirtz","goals":"1","assists":"1","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0}],"homeGoals":10,"lineupAway":[{"id":"p_1789775584651","pos":"POR","rating":"4.0","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":24,"offsetY":4},{"id":"p_1789775621551","pos":"LD","rating":"6.6","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":25,"offsetY":-10},{"id":"p_1789775592282","pos":"DEF","rating":"5.9","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":79,"offsetY":0},{"id":"p_1789775611378","pos":"DEF","rating":"6.2","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":71,"offsetY":15},{"id":"p_1789775601169","pos":"LI","rating":"5.6","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":24,"offsetY":26},{"id":"p_1789775636385","pos":"MC","rating":"5.0","minute":"","subOut":"","goals":"","assists":"","yellows":"2","reds":"1","offsetX":14,"offsetY":25},{"id":"p_1789775646388","pos":"MC","rating":"6.8","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":37,"offsetY":-6},{"id":"p_1789775627460","pos":"MC","rating":"6.2","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":29,"offsetY":-27},{"id":"p_1789775662456","pos":"ED","rating":"7.4","minute":"","subOut":"","goals":"1","assists":"","yellows":"1","reds":"","offsetX":6,"offsetY":-25},{"id":"p_1789775654531","pos":"DC","rating":"7.3","minute":"","subOut":"","goals":"","assists":"1","yellows":"","reds":"","offsetX":-9,"offsetY":-2},{"id":"p_1789775669385","pos":"EI","rating":"6.7","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":9,"offsetY":33},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0}]},{"round":12,"homeId":"t4","awayId":"t3","homeGoals":null,"id":"m45","awayGoals":null},{"formationAway":"4-3-3","awayId":"t1","mvp":"p_1789774920173","homeGoals":9,"homeId":"t5","lineupHome":[{"id":"p_1789774845324","pos":"POR","rating":"4.9","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-15,"offsetY":4},{"id":"p_1789774879200","pos":"LI","rating":"7.3","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-15,"offsetY":-4},{"id":"p_1789774864561","pos":"DEF","rating":"6.8","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-61,"offsetY":-4},{"id":"p_1789774855109","pos":"DEF","rating":"6.9","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-63,"offsetY":1},{"id":"p_1789774872895","pos":"LD","rating":"6.2","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-21,"offsetY":10},{"id":"p_1789774897178","pos":"MC","rating":"8.9","minute":"","subOut":"","goals":"","assists":"2","yellows":"","reds":"","offsetX":-35,"offsetY":45},{"id":"p_1789774903802","pos":"MCO","rating":"8.1","minute":"","subOut":"","goals":"3","assists":"","yellows":"","reds":"","offsetX":47,"offsetY":-2},{"id":"p_1789776991799","pos":"MC","rating":"6.9","minute":"","subOut":"","goals":"","assists":"1","yellows":"","reds":"","offsetX":-38,"offsetY":-67},{"id":"p_1789774926829","pos":"EI","rating":"6.6","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":-20},{"id":"p_1789774920173","pos":"DC","rating":"10","minute":"","subOut":"","goals":"5","assists":"2","yellows":"","reds":"","offsetX":4,"offsetY":-2},{"id":"p_1789774890194","pos":"ED","rating":"8.3","minute":"","subOut":"","goals":"1","assists":"3","yellows":"","reds":"","offsetX":-10,"offsetY":18},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0}],"formationHome":"4-3-3","awayGoals":3,"round":12,"lineupAway":[{"id":"p_1789773699848","pos":"POR","rating":"4.0","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":30,"offsetY":7},{"id":"p_1789773765743","pos":"LD","rating":"5.6","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":38,"offsetY":-2},{"id":"p_1789773733507","pos":"DEF","rating":"9.0","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":82,"offsetY":-6},{"id":"p_1789773724813","pos":"DEF","rating":"7.5","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":82,"offsetY":0},{"id":"p_1789773755947","pos":"LI","rating":"6.5","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":27,"offsetY":7},{"id":"p_1789773779792","pos":"MC","rating":"6.9","minute":"","subOut":"","goals":"","assists":"","yellows":"1","reds":"","offsetX":69,"offsetY":63},{"id":"p_1789773772738","pos":"MCO","rating":"6.9","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-11,"offsetY":-1},{"id":"p_1789773786885","pos":"MC","rating":"7.0","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":65,"offsetY":-56},{"id":"p_1789773741881","pos":"ED","rating":"7.4","minute":"","subOut":"","goals":"2","assists":"","yellows":"","reds":"","offsetX":5,"offsetY":-24},{"id":"p_1789773794611","pos":"DC","rating":"8.1","minute":"","subOut":"","goals":"1","assists":"2","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"p_1789773801135","pos":"EI","rating":"7.0","minute":"","subOut":"","goals":"","assists":"1","yellows":"","reds":"","offsetX":0,"offsetY":30},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0}],"id":"m46"},{"lineupAway":[{"id":"p_1789758556104","pos":"POR","rating":"5.6","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":22,"offsetY":2},{"id":"p_1789758637752","pos":"LD","rating":"6.7","minute":"","subOut":"","goals":"","assists":"1","yellows":"","reds":"","offsetX":37,"offsetY":1},{"id":"p_1789758579203","pos":"DEF","rating":"5.7","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":95,"offsetY":-2},{"id":"p_1789775839120","pos":"DEF","rating":"6.5","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":93,"offsetY":9},{"id":"p_1789758567289","pos":"LI","rating":"6.7","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":45,"offsetY":18},{"id":"p_1789758622148","pos":"MD","rating":"6.6","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":3,"offsetY":5},{"id":"p_1789758676351","pos":"MCD","rating":"7.3","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":109,"offsetY":19},{"id":"p_1789758655992","pos":"MCO","rating":"8.2","minute":"","subOut":"","goals":"1","assists":"","yellows":"","reds":"","offsetX":-54,"offsetY":-10},{"id":"p_1789775845294","pos":"MCD","rating":"6.6","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":112,"offsetY":-25},{"id":"p_1789758646366","pos":"MI","rating":"8.8","minute":"","subOut":"","goals":"1","assists":"1","yellows":"","reds":"","offsetX":-1,"offsetY":-16},{"id":"p_1789758716065","pos":"DC","rating":"10","minute":"","subOut":"","goals":"2","assists":"1","yellows":"","reds":"","offsetX":-12,"offsetY":1},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0}],"formationHome":"4-5-1","homeGoals":0,"lineupHome":[{"id":"p_1789775584651","pos":"POR","rating":"4.8","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-28,"offsetY":-2},{"id":"p_1789775601169","pos":"LI","rating":"6.1","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"1","offsetX":-21,"offsetY":-3},{"id":"p_1789775592282","pos":"DEF","rating":"6.6","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-76,"offsetY":-6},{"id":"p_1789775611378","pos":"DEF","rating":"6.1","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-78,"offsetY":-4},{"id":"p_1789775621551","pos":"LD","rating":"5.6","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-34,"offsetY":10},{"id":"p_1789775669385","pos":"MI","rating":"6.1","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":8,"offsetY":1},{"id":"p_1789775646388","pos":"MC","rating":"6.3","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-21,"offsetY":19},{"id":"p_1789775627460","pos":"MCD","rating":"6.5","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-96,"offsetY":2},{"id":"p_1789777446058","pos":"MC","rating":"5.6","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-20,"offsetY":-28},{"id":"p_1789775662456","pos":"MD","rating":"6.5","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":12,"offsetY":-14},{"id":"p_1789775654531","pos":"DC","rating":"6.0","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":5,"offsetY":1},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0}],"round":12,"formationAway":"4-2-3-1","id":"m47","homeId":"t9","awayId":"t2","mvp":"p_1789758716065","awayGoals":4},{"lineupHome":[{"offsetX":-24,"offsetY":4,"assists":"","id":"p_1789775412094","subOut":"","rating":"4.0","reds":"","pos":"POR","minute":"","yellows":"","goals":""},{"rating":"7.1","pos":"LI","subOut":"","offsetY":-11,"assists":"","minute":"","offsetX":-53,"yellows":"","goals":"","reds":"","id":"p_1789775447231"},{"rating":"8.3","subOut":"","offsetY":-3,"pos":"DEF","assists":"","offsetX":-81,"minute":"","yellows":"","id":"p_1789775420557","reds":"","goals":""},{"id":"p_1789777328229","reds":"","subOut":"","rating":"6.7","yellows":"","minute":"","offsetY":5,"assists":"","goals":"","offsetX":-81,"pos":"DEF"},{"reds":"","goals":"","yellows":"","pos":"LD","offsetX":-61,"minute":"","assists":"","subOut":"","offsetY":21,"rating":"7.0","id":"p_1789775438389"},{"goals":"","pos":"MC","offsetX":-43,"reds":"","assists":"","offsetY":41,"minute":"","yellows":"","id":"p_1789775453826","rating":"7.4","subOut":""},{"offsetX":43,"pos":"MCO","offsetY":6,"assists":"1","id":"p_1789775462666","rating":"7.3","subOut":"","reds":"","goals":"","minute":"","yellows":""},{"id":"p_1789777342145","offsetX":-38,"reds":"","goals":"1","assists":"","offsetY":-50,"minute":"","yellows":"","subOut":"","rating":"7.5","pos":"MC"},{"yellows":"","id":"p_1789775487303","goals":"","minute":"","reds":"","offsetX":-1,"assists":"","subOut":"","pos":"EI","rating":"6.7","offsetY":-29},{"pos":"DC","yellows":"","rating":"6.3","offsetX":0,"subOut":"","goals":"","id":"p_1789775480517","reds":"","offsetY":0,"minute":"","assists":""},{"reds":"","yellows":"","minute":"","goals":"","subOut":"","rating":"5.9","pos":"ED","assists":"","offsetY":44,"offsetX":0,"id":"p_1789775470223"},{"offsetY":0,"reds":"","subOut":"","assists":"","rating":"","offsetX":0,"minute":"","pos":"0","goals":"","yellows":"","id":""},{"pos":"0","yellows":"","goals":"","minute":"","id":"","offsetX":0,"rating":"","reds":"","assists":"","subOut":"","offsetY":0},{"reds":"","id":"","yellows":"","offsetX":0,"subOut":"","rating":"","goals":"","offsetY":0,"minute":"","pos":"0","assists":""},{"reds":"","assists":"","minute":"","offsetY":0,"goals":"","subOut":"","offsetX":0,"rating":"","yellows":"","pos":"0","id":""},{"offsetX":0,"pos":"0","offsetY":0,"reds":"","assists":"","goals":"","rating":"","id":"","subOut":"","yellows":"","minute":""},{"reds":"","offsetX":0,"goals":"","assists":"","offsetY":0,"pos":"0","minute":"","yellows":"","id":"","subOut":"","rating":""}],"formationAway":"4-2-3-1","homeId":"t8","homeGoals":1,"awayId":"t6","round":12,"lineupAway":[{"goals":"","yellows":"","pos":"POR","minute":"","reds":"","rating":"6.8","subOut":"","assists":"","offsetY":5,"id":"p_1789775018408","offsetX":24},{"reds":"","yellows":"","offsetX":35,"pos":"LD","goals":"","subOut":"","rating":"6.5","offsetY":-13,"id":"p_1789775059509","minute":"","assists":""},{"offsetY":7,"pos":"DEF","rating":"7.7","assists":"","subOut":"","offsetX":74,"reds":"","minute":"","goals":"","yellows":"","id":"p_1789775039411"},{"pos":"DEF","rating":"7.0","yellows":"","subOut":"","reds":"","minute":"","offsetY":10,"goals":"","assists":"","id":"p_1789775048962","offsetX":75},{"rating":"6.7","yellows":"","subOut":"","id":"p_1789775066982","pos":"LI","minute":"","reds":"","offsetY":20,"goals":"","assists":"","offsetX":37},{"offsetX":-10,"offsetY":-4,"id":"p_1789775107003","pos":"MD","assists":"","rating":"6.3","subOut":"","minute":"","goals":"","yellows":"","reds":""},{"reds":"","goals":"","id":"p_1789775073065","yellows":"","minute":"","offsetX":94,"assists":"","subOut":"","pos":"MCD","offsetY":17,"rating":"6.9"},{"offsetX":-53,"reds":"","offsetY":-5,"id":"p_1789775078995","assists":"","subOut":"","rating":"8.1","goals":"1","pos":"MCO","minute":"","yellows":""},{"subOut":"","offsetY":-17,"rating":"8.0","assists":"","minute":"","id":"p_1789775025113","offsetX":93,"yellows":"","reds":"","pos":"MCD","goals":""},{"yellows":"","minute":"","subOut":"","rating":"8.5","goals":"1","reds":"","assists":"1","id":"p_1789775087509","offsetY":-9,"pos":"MI","offsetX":-7},{"goals":"","offsetX":-12,"pos":"DC","reds":"","assists":"","offsetY":2,"id":"p_1789775096290","minute":"","yellows":"","rating":"6.0","subOut":""},{"pos":"0","offsetX":0,"goals":"","assists":"2","offsetY":0,"minute":"20","rating":"8.8","id":"p_1789777120874","yellows":"","reds":"","subOut":"C. Ronaldo"},{"offsetY":0,"reds":"","subOut":"De Frutos","assists":"1","rating":"10","offsetX":0,"minute":"20","pos":"0","goals":"2","yellows":"","id":"p_1789777103078"},{"subOut":"Emre Can","yellows":"","rating":"6.3","reds":"","id":"p_1789777113524","minute":"20","offsetY":0,"assists":"","goals":"","offsetX":0,"pos":"0"},{"goals":"","pos":"0","assists":"","offsetY":0,"minute":"","reds":"","offsetX":0,"rating":"","subOut":"","yellows":"","id":""},{"assists":"","minute":"","offsetY":0,"subOut":"","rating":"","goals":"","offsetX":0,"pos":"0","yellows":"","reds":"","id":""},{"offsetX":0,"offsetY":0,"assists":"","subOut":"","pos":"0","rating":"","reds":"","minute":"","yellows":"","goals":"","id":""}],"awayGoals":4,"formationHome":"4-3-3","mvp":"p_1789777103078","id":"m48"},{"awayId":"t5","awayGoals":2,"formationAway":"4-3-3","id":"m49","homeId":"t7","mvp":"p_1789774845324","lineupAway":[{"id":"p_1789774845324","pos":"POR","rating":"8.7","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":33,"offsetY":1},{"id":"p_1789774872895","pos":"LD","rating":"6.9","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":27,"offsetY":2},{"id":"p_1789774855109","pos":"DEF","rating":"7.6","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":89,"offsetY":1},{"id":"p_1789774864561","pos":"DEF","rating":"6.4","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":89,"offsetY":5},{"id":"p_1789774879200","pos":"LI","rating":"6.6","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":44,"offsetY":18},{"id":"p_1789774897178","pos":"MC","rating":"7.3","minute":"","subOut":"","goals":"","assists":"1","yellows":"","reds":"","offsetX":22,"offsetY":45},{"id":"p_1789774903802","pos":"MCO","rating":"8.6","minute":"","subOut":"","goals":"1","assists":"1","yellows":"","reds":"","offsetX":-46,"offsetY":0},{"id":"p_1789776991799","pos":"MC","rating":"6.7","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":25,"offsetY":-48},{"id":"p_1789774890194","pos":"ED","rating":"6.7","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":1,"offsetY":-36},{"id":"p_1789774920173","pos":"DC","rating":"7.2","minute":"","subOut":"","goals":"1","assists":"","yellows":"","reds":"","offsetX":-16,"offsetY":2},{"id":"p_1789774926829","pos":"EI","rating":"6.2","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":35},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0}],"homeGoals":1,"lineupHome":[{"id":"p_1789775231868","pos":"POR","rating":"5.0","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-23,"offsetY":-12},{"id":"p_1789775254757","pos":"LI","rating":"8.1","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-41,"offsetY":-14},{"id":"p_1789775238164","pos":"DEF","rating":"6.5","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-68,"offsetY":-9},{"id":"p_1789775247612","pos":"DEF","rating":"6.0","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-70,"offsetY":-2},{"id":"p_1789775272926","pos":"LD","rating":"7.0","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-48,"offsetY":9},{"id":"p_1789775306911","pos":"MI","rating":"6.4","minute":"","subOut":"","goals":"","assists":"1","yellows":"","reds":"","offsetX":-5,"offsetY":3},{"id":"p_1789775282335","pos":"MCD","rating":"7.1","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-80,"offsetY":14},{"id":"p_1789775267243","pos":"MCO","rating":"7.5","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":62,"offsetY":-8},{"id":"p_1789777245156","pos":"MCD","rating":"7.1","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-86,"offsetY":-35},{"id":"p_1789775296339","pos":"MD","rating":"6.2","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-3,"offsetY":-18},{"id":"p_1789775288010","pos":"DC","rating":"8.4","minute":"","subOut":"","goals":"1","assists":"","yellows":"","reds":"","offsetX":13,"offsetY":-1},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0}],"round":13,"formationHome":"4-2-3-1"},{"lineupAway":[{"id":"p_1789775584651","pos":"POR","rating":"5.5","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":21,"offsetY":2},{"id":"p_1789775621551","pos":"LD","rating":"5.5","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":24,"offsetY":2},{"id":"p_1789775592282","pos":"DEF","rating":"5.5","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":79,"offsetY":-2},{"id":"p_1789775611378","pos":"DEF","rating":"5.5","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":80,"offsetY":3},{"id":"p_1789775601169","pos":"LI","rating":"4.0","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":31,"offsetY":2},{"id":"p_1789775662456","pos":"MD","rating":"5.5","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"1","offsetX":4,"offsetY":19},{"id":"p_1789775646388","pos":"MC","rating":"5.5","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":80,"offsetY":21},{"id":"p_1789775636385","pos":"MCO","rating":"5.5","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-62,"offsetY":-3},{"id":"p_1789775627460","pos":"MC","rating":"5.5","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":75,"offsetY":-25},{"id":"p_1789775669385","pos":"MI","rating":"5.5","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":2,"offsetY":-15},{"id":"p_1789775654531","pos":"DC","rating":"5.5","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-23,"offsetY":2},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0}],"formationHome":"4-3-3","homeGoals":3,"id":"m50","lineupHome":[{"id":"p_1789774078106","pos":"POR","rating":"7","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-21,"offsetY":3},{"id":"p_1789775962891","pos":"LI","rating":"7","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-18,"offsetY":-4},{"id":"p_1789774095752","pos":"DEF","rating":"7","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-73,"offsetY":-6},{"id":"p_1789774085024","pos":"DEF","rating":"7","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-74,"offsetY":0},{"id":"p_1789774113394","pos":"LD","rating":"7","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-19,"offsetY":9},{"id":"p_1789774172060","pos":"MI","rating":"7","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"p_1789774120097","pos":"MC","rating":"7","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-47,"offsetY":20},{"id":"p_1789774126201","pos":"MCO","rating":"7","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":59,"offsetY":-6},{"id":"p_1789774132131","pos":"MC","rating":"7","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-48,"offsetY":-37},{"id":"p_1789774105748","pos":"MD","rating":"7","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-14,"offsetY":-17},{"id":"p_1789774140350","pos":"DC","rating":"7","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":14,"offsetY":2},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0}],"formationAway":"4-3-3","awayGoals":0,"awayId":"t9","round":13,"homeId":"t3"},{"lineupHome":[{"id":"p_1789773699848","pos":"POR","rating":"4.9","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-25,"offsetY":5},{"id":"p_1789773755947","pos":"LI","rating":"6.8","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-33,"offsetY":-9},{"id":"p_1789773733507","pos":"DEF","rating":"6.1","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-70,"offsetY":-4},{"id":"p_1789773724813","pos":"DEF","rating":"6.5","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-69,"offsetY":-1},{"id":"p_1789773765743","pos":"LD","rating":"6.8","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-28,"offsetY":16},{"id":"p_1789773779792","pos":"MC","rating":"7.0","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-35,"offsetY":53},{"id":"p_1789773772738","pos":"MCO","rating":"7.9","minute":"","subOut":"","goals":"","assists":"1","yellows":"","reds":"","offsetX":33,"offsetY":4},{"id":"p_1789773786885","pos":"MC","rating":"6.9","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-37,"offsetY":-45},{"id":"p_1789773801135","pos":"EI","rating":"6.6","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-2,"offsetY":-30},{"id":"p_1789773794611","pos":"DC","rating":"8.5","minute":"","subOut":"","goals":"1","assists":"","yellows":"1","reds":"","offsetX":0,"offsetY":0},{"id":"p_1789776881586","pos":"ED","rating":"5.5","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-5,"offsetY":32},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0}],"formationHome":"4-3-3","round":13,"mvp":"p_1789775480517","lineupAway":[{"id":"p_1789775412094","pos":"POR","rating":"6.0","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":21,"offsetY":-5},{"id":"p_1789775438389","pos":"LD","rating":"6.6","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":10,"offsetY":-3},{"id":"p_1789777328229","pos":"DEF","rating":"7.3","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":60,"offsetY":-1},{"id":"p_1789775420557","pos":"DEF","rating":"6.8","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":64,"offsetY":6},{"id":"p_1789775447231","pos":"LI","rating":"6.7","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":16,"offsetY":15},{"id":"p_1789775453826","pos":"MC","rating":"7.5","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":38,"offsetY":69},{"id":"p_1789775462666","pos":"MCO","rating":"7.4","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-35,"offsetY":12},{"id":"p_1789777342145","pos":"MC","rating":"6.9","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":37,"offsetY":-38},{"id":"p_1789775470223","pos":"ED","rating":"9.2","minute":"","subOut":"","goals":"1","assists":"2","yellows":"","reds":"","offsetX":2,"offsetY":-29},{"id":"p_1789775480517","pos":"DC","rating":"10","minute":"","subOut":"","goals":"3","assists":"1","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"p_1789775487303","pos":"EI","rating":"6.5","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":11,"offsetY":30},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0}],"awayGoals":4,"formationAway":"4-3-3","id":"m51","homeId":"t1","homeGoals":1,"awayId":"t8"},{"formationHome":"4-4-2","awayGoals":1,"mvp":"p_1789758716065","formationAway":"4-2-3-1","round":13,"awayId":"t6","lineupHome":[{"id":"p_1789758556104","pos":"POR","rating":"6.4","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-19,"offsetY":5},{"id":"p_1789758646366","pos":"LI","rating":"6.7","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-24,"offsetY":-10},{"id":"p_1789758579203","pos":"DEF","rating":"7.0","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-68,"offsetY":-5},{"id":"p_1789775839120","pos":"DEF","rating":"6.6","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-68,"offsetY":3},{"id":"p_1789758622148","pos":"LD","rating":"7.5","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-32,"offsetY":13},{"id":"p_1789758655992","pos":"MC","rating":"7.7","minute":"","subOut":"","goals":"","assists":"1","yellows":"","reds":"","offsetX":3,"offsetY":8},{"id":"p_1789758676351","pos":"MCD","rating":"6.6","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-82,"offsetY":46},{"id":"p_1789758567289","pos":"MCO","rating":"6.1","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":72,"offsetY":-38},{"id":"p_1789775845294","pos":"MC","rating":"7.5","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":1,"offsetY":-9},{"id":"p_1789758690682","pos":"DC","rating":"6.4","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":18,"offsetY":3},{"id":"p_1789758716065","pos":"DC","rating":"8.4","minute":"","subOut":"","goals":"1","assists":"","yellows":"","reds":"","offsetX":17,"offsetY":0},{"id":"p_1789758637752","pos":"0","rating":"6.3","minute":"27","subOut":"Lewandowski","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0}],"homeGoals":1,"homeId":"t2","id":"m52","lineupAway":[{"id":"p_1789775018408","pos":"POR","rating":"6.9","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":21,"offsetY":8},{"id":"p_1789775059509","pos":"LD","rating":"7.4","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":30,"offsetY":-12},{"id":"p_1789775039411","pos":"DEF","rating":"7.0","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":81,"offsetY":-15},{"id":"p_1789775048962","pos":"DEF","rating":"6.6","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":77,"offsetY":2},{"id":"p_1789775066982","pos":"LI","rating":"7.5","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":42,"offsetY":10},{"id":"p_1789775107003","pos":"MD","rating":"6.2","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-3,"offsetY":-3},{"id":"p_1789775073065","pos":"MCD","rating":"6.9","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":56,"offsetY":1},{"id":"p_1789775078995","pos":"MCO","rating":"6.9","minute":"","subOut":"","goals":"","assists":"1","yellows":"","reds":"","offsetX":-44,"offsetY":-3},{"id":"p_1789775025113","pos":"MCD","rating":"6.0","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":55,"offsetY":-17},{"id":"p_1789775087509","pos":"MI","rating":"6.3","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-6,"offsetY":-1},{"id":"p_1789775096290","pos":"DC","rating":"7.6","minute":"","subOut":"","goals":"1","assists":"","yellows":"","reds":"","offsetX":-14,"offsetY":4},{"id":"p_1789777120874","pos":"0","rating":"6.6","minute":"20","subOut":"C. Ronaldo","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"p_1789777103078","pos":"0","rating":"6.3","minute":"20","subOut":"De Frutos","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"p_1789777113524","pos":"0","rating":"6.4","minute":"20","subOut":"Emre Can","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0}]},{"round":14,"awayId":"t4","homeGoals":4,"id":"m53","awayGoals":1,"homeId":"t9","lineupHome":[{"id":"p_1789775584651","pos":"POR","rating":"4.9","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-24,"offsetY":5},{"id":"p_1789775621551","pos":"DEF","rating":"6.2","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-49,"offsetY":29},{"id":"p_1789775601169","pos":"DEF","rating":"6.8","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-92,"offsetY":7},{"id":"p_1789775592282","pos":"DEF","rating":"6.4","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-50,"offsetY":-12},{"id":"p_1789775669385","pos":"MI","rating":"8.5","minute":"","subOut":"","goals":"2","assists":"","yellows":"","reds":"","offsetX":19,"offsetY":4},{"id":"p_1789775636385","pos":"MCO","rating":"8.0","minute":"","subOut":"","goals":"","assists":"2","yellows":"","reds":"","offsetX":94,"offsetY":12},{"id":"p_1789775627460","pos":"MC","rating":"9.5","minute":"","subOut":"","goals":"1","assists":"1","yellows":"","reds":"","offsetX":-47,"offsetY":-53},{"id":"p_1789775646388","pos":"MC","rating":"6.8","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-47,"offsetY":-34},{"id":"p_1789777446058","pos":"MCO","rating":"7.0","minute":"","subOut":"","goals":"1","assists":"","yellows":"","reds":"","offsetX":87,"offsetY":-76},{"id":"p_1789777460511","pos":"MD","rating":"6.8","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":7,"offsetY":-81},{"id":"p_1789775654531","pos":"DC","rating":"6.8","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":32,"offsetY":4},{"id":"p_1789777453788","pos":"0","rating":"5.8","minute":"66","subOut":"Thuram","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"p_1789775611378","pos":"0","rating":"5.9","minute":"68","subOut":"D. Neres","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0}],"lineupAway":[{"id":"p_1789774602498","pos":"POR","rating":"5.5","minute":"","subOut":"","goals":"","assists":"1","yellows":"","reds":"","offsetX":25,"offsetY":0},{"id":"p_1789776628109","pos":"LD","rating":"7.2","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":35,"offsetY":-7},{"id":"p_1789774626175","pos":"DEF","rating":"6.9","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":79,"offsetY":-2},{"id":"p_1789774614344","pos":"DEF","rating":"7.6","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":78,"offsetY":8},{"id":"p_1789774667919","pos":"LI","rating":"7.8","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":40,"offsetY":12},{"id":"p_1789774687786","pos":"MC","rating":"7.6","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":57,"offsetY":58},{"id":"p_1789774674662","pos":"MCO","rating":"6.0","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-42,"offsetY":2},{"id":"p_1789774681709","pos":"MC","rating":"5.3","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":55,"offsetY":-35},{"id":"p_1789774712827","pos":"ED","rating":"5.9","minute":"","subOut":"","goals":"1","assists":"","yellows":"","reds":"","offsetX":24,"offsetY":-28},{"id":"p_1789774694610","pos":"DC","rating":"6.1","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-15,"offsetY":2},{"id":"p_1789776655217","pos":"EI","rating":"5.4","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":25,"offsetY":37},{"id":"p_1789774648964","pos":"0","rating":"5.4","minute":"66","subOut":"Havertz","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"p_1789776660905","pos":"0","rating":"5.9","minute":"66","subOut":"B. Saka","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"p_1789776643477","pos":"0","rating":"5.2","minute":"70","subOut":"Mac Allister","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"p_1789774705753","pos":"0","rating":"6.0","minute":"70","subOut":"Rabiot","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0}],"formationHome":"3-4-3","formationAway":"4-3-3","mvp":"p_1789775627460"},{"id":"m54","formationAway":"4-2-3-1","lineupHome":[{"reds":"","yellows":"","goals":"","minute":"","subOut":"","rating":"5.1","assists":"","offsetY":-5,"pos":"POR","id":"p_1789775412094","offsetX":-32},{"rating":"6.6","subOut":"","yellows":"","pos":"LI","minute":"","id":"p_1789775447231","offsetY":0,"assists":"","offsetX":-51,"goals":"","reds":""},{"id":"p_1789775420557","reds":"","goals":"","yellows":"","offsetX":-87,"minute":"","assists":"","offsetY":-1,"subOut":"","pos":"DEF","rating":"8.9"},{"id":"p_1789777328229","yellows":"","subOut":"","rating":"9.1","offsetX":-88,"reds":"","minute":"","offsetY":3,"pos":"DEF","assists":"","goals":""},{"reds":"","id":"p_1789775438389","goals":"","yellows":"","minute":"","offsetX":-54,"assists":"","offsetY":0,"pos":"LD","subOut":"","rating":"7.4"},{"reds":"","yellows":"","id":"p_1789775453826","offsetX":-42,"subOut":"","rating":"8.3","goals":"2","pos":"MC","offsetY":38,"minute":"","assists":""},{"offsetX":51,"assists":"","goals":"1","offsetY":-5,"pos":"MCO","minute":"","reds":"","subOut":"","yellows":"","rating":"9.0","id":"p_1789775462666"},{"offsetX":-40,"id":"p_1789777342145","offsetY":-56,"pos":"MC","reds":"","assists":"1","goals":"1","rating":"9.4","subOut":"","minute":"","yellows":""},{"assists":"1","goals":"","id":"p_1789775487303","offsetY":-33,"minute":"","offsetX":0,"pos":"EI","rating":"7.1","reds":"","subOut":"","yellows":""},{"offsetY":0,"subOut":"","reds":"","rating":"10","assists":"2","offsetX":3,"id":"p_1789775480517","minute":"","goals":"3","yellows":"","pos":"DC"},{"offsetX":0,"id":"p_1789775470223","offsetY":25,"reds":"","pos":"ED","assists":"3","goals":"","rating":"7.6","subOut":"","yellows":"","minute":""},{"rating":"","subOut":"","pos":"0","yellows":"","minute":"","offsetY":0,"assists":"","goals":"","offsetX":0,"reds":"","id":""},{"id":"","yellows":"","goals":"","pos":"0","minute":"","offsetX":0,"rating":"","assists":"","subOut":"","reds":"","offsetY":0},{"rating":"","subOut":"","offsetY":0,"assists":"","id":"","offsetX":0,"minute":"","pos":"0","yellows":"","goals":"","reds":""},{"offsetX":0,"pos":"0","offsetY":0,"reds":"","assists":"","goals":"","rating":"","id":"","subOut":"","yellows":"","minute":""},{"reds":"","yellows":"","minute":"","goals":"","subOut":"","rating":"","id":"","assists":"","offsetY":0,"pos":"0","offsetX":0},{"offsetX":0,"reds":"","goals":"","assists":"","offsetY":0,"id":"","minute":"","pos":"0","yellows":"","subOut":"","rating":""}],"lineupAway":[{"pos":"POR","goals":"","yellows":"","reds":"","offsetX":36,"minute":"","assists":"","offsetY":-5,"rating":"4.0","subOut":"","id":"p_1789775231868"},{"pos":"LD","yellows":"","rating":"6.0","offsetX":41,"id":"p_1789775272926","subOut":"","reds":"","goals":"","minute":"","offsetY":-7,"assists":""},{"assists":"","reds":"","minute":"","offsetY":4,"goals":"","subOut":"","offsetX":99,"rating":"6.4","pos":"DEF","yellows":"","id":"p_1789775247612"},{"reds":"","subOut":"","rating":"8.2","yellows":"","minute":"","id":"p_1789775238164","offsetY":8,"goals":"","assists":"","pos":"DEF","offsetX":103},{"reds":"","id":"p_1789775254757","yellows":"","offsetX":54,"subOut":"","goals":"","rating":"6.3","pos":"LI","offsetY":14,"minute":"","assists":""},{"id":"p_1789775296339","yellows":"","goals":"","pos":"MD","minute":"","offsetX":-19,"assists":"","rating":"5.5","subOut":"","reds":"","offsetY":-9},{"pos":"MCD","yellows":"","id":"p_1789775282335","rating":"6.6","subOut":"","offsetX":112,"goals":"","offsetY":10,"minute":"","assists":"","reds":""},{"yellows":"","minute":"","subOut":"","rating":"6.6","goals":"","assists":"1","reds":"","id":"p_1789775267243","pos":"MCO","offsetY":-4,"offsetX":-28},{"pos":"MCD","reds":"","yellows":"","offsetX":113,"goals":"","rating":"6.6","subOut":"","id":"p_1789777245156","offsetY":-29,"minute":"","assists":""},{"yellows":"","pos":"MI","subOut":"","rating":"6.9","reds":"","offsetX":-20,"minute":"","offsetY":-7,"id":"p_1789775306911","assists":"1","goals":""},{"id":"p_1789775288010","assists":"","offsetY":0,"minute":"","reds":"","goals":"2","offsetX":0,"subOut":"","rating":"8.5","yellows":"","pos":"DC"},{"subOut":"","rating":"","offsetY":0,"assists":"","minute":"","offsetX":0,"reds":"","id":"","yellows":"","pos":"0","goals":""},{"offsetX":0,"offsetY":0,"assists":"","reds":"","subOut":"","rating":"","pos":"0","id":"","minute":"","yellows":"","goals":""},{"reds":"","goals":"","id":"","yellows":"","offsetX":0,"minute":"","assists":"","pos":"0","subOut":"","offsetY":0,"rating":""},{"goals":"","assists":"","offsetY":0,"pos":"0","minute":"","reds":"","offsetX":0,"rating":"","subOut":"","yellows":"","id":""},{"rating":"","subOut":"","offsetY":0,"assists":"","pos":"0","offsetX":0,"minute":"","id":"","yellows":"","reds":"","goals":""},{"id":"","offsetX":0,"assists":"","goals":"","offsetY":0,"pos":"0","minute":"","rating":"","yellows":"","subOut":"","reds":""}],"awayGoals":2,"awayId":"t7","formationHome":"4-3-3","mvp":"p_1789775480517","round":14,"homeGoals":7,"homeId":"t8"},{"id":"m55","awayId":"t3","awayGoals":null,"homeGoals":null,"homeId":"t6","round":14},{"lineupAway":[{"id":"p_1789773699848","pos":"POR","rating":"4.2","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":22,"offsetY":4},{"id":"p_1789773765743","pos":"LD","rating":"6.5","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":-6},{"id":"p_1789773733507","pos":"DEF","rating":"5.5","minute":"","subOut":"","goals":"","assists":"","yellows":"1","reds":"","offsetX":52,"offsetY":-2},{"id":"p_1789773724813","pos":"DEF","rating":"7.3","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":55,"offsetY":10},{"id":"p_1789773755947","pos":"LI","rating":"6.8","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":27,"offsetY":11},{"id":"p_1789773779792","pos":"MC","rating":"6.6","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":27,"offsetY":60},{"id":"p_1789773772738","pos":"MCO","rating":"6.9","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-37,"offsetY":3},{"id":"p_1789773786885","pos":"MC","rating":"5.2","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":27,"offsetY":-45},{"id":"p_1789773741881","pos":"ED","rating":"6.3","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-8,"offsetY":-33},{"id":"p_1789773794611","pos":"DC","rating":"6.7","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"p_1789773801135","pos":"EI","rating":"5.4","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-2,"offsetY":35},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0}],"homeId":"t2","homeGoals":4,"formationAway":"4-3-3","lineupHome":[{"id":"p_1789758556104","pos":"POR","rating":"7.6","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-19,"offsetY":8},{"id":"p_1789758567289","pos":"LI","rating":"6.8","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-53,"offsetY":-6},{"id":"p_1789758579203","pos":"DEF","rating":"7.9","minute":"","subOut":"","goals":"1","assists":"","yellows":"","reds":"","offsetX":-78,"offsetY":-5},{"id":"p_1789775839120","pos":"DEF","rating":"6.9","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-78,"offsetY":11},{"id":"p_1789758637752","pos":"LD","rating":"6.7","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-51,"offsetY":12},{"id":"p_1789758646366","pos":"MI","rating":"6.9","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-1,"offsetY":-12},{"id":"p_1789758655992","pos":"MC","rating":"8.4","minute":"","subOut":"","goals":"","assists":"1","yellows":"","reds":"","offsetX":-44,"offsetY":6},{"id":"p_1789758676351","pos":"MC","rating":"6.8","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-45,"offsetY":6},{"id":"p_1789758622148","pos":"MD","rating":"8.6","minute":"","subOut":"","goals":"","assists":"3","yellows":"","reds":"","offsetX":0,"offsetY":12},{"id":"p_1789758690682","pos":"DC","rating":"6.8","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":2,"offsetY":23},{"id":"p_1789758716065","pos":"DC","rating":"10.0","minute":"","subOut":"","goals":"3","assists":"","yellows":"","reds":"","offsetX":3,"offsetY":-9},{"id":"p_1789775845294","pos":"0","rating":"7.4","minute":"45","subOut":"Lewandowski","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0}],"awayId":"t1","round":14,"id":"m56","mvp":"p_1789758716065","awayGoals":0,"formationHome":"4-4-2"},{"mvp":"p_1789774890194","formationHome":"4-3-3","homeId":"t5","lineupHome":[{"id":"p_1789774845324","offsetX":-29,"offsetY":4,"reds":"","assists":"","pos":"POR","goals":"","rating":"5.1","subOut":"","minute":"","yellows":""},{"offsetX":-22,"offsetY":-13,"pos":"LI","id":"p_1789774879200","reds":"","assists":"","goals":"","rating":"6.8","subOut":"","yellows":"","minute":""},{"pos":"DEF","offsetX":-73,"offsetY":-12,"assists":"","rating":"5.8","subOut":"","goals":"","minute":"","reds":"","yellows":"","id":"p_1789774855109"},{"pos":"DEF","offsetX":-75,"offsetY":21,"reds":"","assists":"","goals":"","rating":"6.0","subOut":"","id":"p_1789774864561","yellows":"","minute":""},{"pos":"LD","yellows":"","goals":"","id":"p_1789774872895","minute":"","offsetX":-20,"assists":"","rating":"6.3","subOut":"","offsetY":28,"reds":""},{"goals":"","offsetX":-42,"pos":"MC","reds":"","assists":"","offsetY":53,"id":"p_1789774897178","minute":"","yellows":"","rating":"6.9","subOut":""},{"pos":"MCO","offsetX":37,"assists":"1","goals":"","offsetY":0,"minute":"","id":"p_1789774903802","reds":"","rating":"7.5","yellows":"","subOut":""},{"yellows":"","pos":"MD","subOut":"","reds":"","rating":"6.6","offsetX":-37,"minute":"","offsetY":-51,"id":"p_1789776991799","goals":"","assists":""},{"reds":"","subOut":"","yellows":"","rating":"6.6","minute":"","offsetY":-30,"pos":"EI","goals":"","assists":"","offsetX":-5,"id":"p_1789774926829"},{"id":"p_1789774920173","yellows":"","goals":"2","minute":"","reds":"","offsetX":0,"subOut":"","assists":"","rating":"8.5","pos":"DC","offsetY":0},{"pos":"ED","yellows":"","rating":"9.5","offsetX":-1,"subOut":"","id":"p_1789774890194","goals":"1","reds":"","minute":"","offsetY":39,"assists":"2"},{"offsetY":0,"id":"","rating":"","subOut":"","assists":"","offsetX":0,"reds":"","pos":"0","minute":"","goals":"","yellows":""},{"offsetX":0,"reds":"","goals":"","assists":"","offsetY":0,"id":"","minute":"","pos":"0","yellows":"","subOut":"","rating":""},{"offsetX":0,"reds":"","offsetY":0,"assists":"","pos":"0","subOut":"","goals":"","rating":"","id":"","minute":"","yellows":""},{"subOut":"","rating":"","yellows":"","id":"","minute":"","offsetY":0,"assists":"","reds":"","offsetX":0,"pos":"0","goals":""},{"assists":"","minute":"","offsetY":0,"rating":"","pos":"0","subOut":"","goals":"","id":"","offsetX":0,"yellows":"","reds":""},{"rating":"","subOut":"","pos":"0","yellows":"","minute":"","offsetY":0,"assists":"","id":"","reds":"","goals":"","offsetX":0}],"round":15,"lineupAway":[{"id":"p_1789775412094","yellows":"","goals":"","minute":"","reds":"","offsetX":21,"subOut":"","assists":"","rating":"5.0","pos":"POR","offsetY":2},{"id":"p_1789775438389","yellows":"","goals":"","minute":"","reds":"","offsetX":29,"assists":"","subOut":"","rating":"6.2","pos":"LD","offsetY":3},{"reds":"1","goals":"","offsetX":69,"assists":"","offsetY":7,"pos":"DEF","minute":"","id":"p_1789775420557","yellows":"","subOut":"","rating":"5.0"},{"id":"p_1789777328229","offsetX":67,"assists":"","goals":"","pos":"DEF","offsetY":20,"minute":"","yellows":"","rating":"6.1","subOut":"","reds":""},{"pos":"LI","goals":"","yellows":"","minute":"","id":"p_1789775447231","offsetX":26,"rating":"6.3","reds":"","assists":"","subOut":"","offsetY":17},{"offsetX":21,"id":"p_1789775453826","reds":"","offsetY":27,"assists":"","subOut":"","goals":"","rating":"6.7","minute":"","yellows":"","pos":"MC"},{"reds":"","yellows":"","offsetX":-43,"pos":"MCO","subOut":"","goals":"","rating":"6.9","offsetY":9,"id":"p_1789775462666","minute":"","assists":""},{"reds":"","yellows":"","offsetX":22,"pos":"MC","subOut":"","goals":"","rating":"5.8","id":"p_1789777342145","offsetY":-33,"minute":"","assists":""},{"assists":"1","minute":"","offsetY":-22,"subOut":"","rating":"8.5","id":"p_1789775470223","offsetX":0,"goals":"1","yellows":"","reds":"","pos":"ED"},{"yellows":"","goals":"1","id":"p_1789775480517","minute":"","rating":"7.4","reds":"","pos":"DC","subOut":"","assists":"","offsetY":4,"offsetX":-6},{"yellows":"","goals":"","minute":"","pos":"EI","reds":"","offsetX":2,"assists":"","subOut":"","rating":"6.1","id":"p_1789775487303","offsetY":27},{"pos":"0","yellows":"","minute":"55","rating":"6.4","goals":"","subOut":"M. Kovačić","assists":"","offsetY":0,"reds":"","offsetX":0,"id":"p_1789775428209"},{"subOut":"","rating":"","yellows":"","minute":"","id":"","offsetY":0,"assists":"","reds":"","pos":"0","offsetX":0,"goals":""},{"offsetY":0,"reds":"","subOut":"","assists":"","rating":"","offsetX":0,"minute":"","pos":"0","goals":"","yellows":"","id":""},{"offsetX":0,"assists":"","goals":"","offsetY":0,"minute":"","pos":"0","reds":"","yellows":"","subOut":"","id":"","rating":""},{"offsetY":0,"rating":"","pos":"0","subOut":"","assists":"","reds":"","offsetX":0,"minute":"","goals":"","id":"","yellows":""},{"id":"","offsetY":0,"subOut":"","reds":"","rating":"","assists":"","offsetX":0,"minute":"","goals":"","yellows":"","pos":"0"}],"awayGoals":2,"awayId":"t8","id":"m57","formationAway":"4-3-3","homeGoals":3},{"homeGoals":null,"awayId":"t6","id":"m58","awayGoals":null,"round":15,"homeId":"t4"},{"homeId":"t7","formationAway":"4-5-1","lineupHome":[{"offsetX":-23,"id":"p_1789775231868","offsetY":-1,"reds":"","assists":"","pos":"POR","goals":"","rating":"4.0","subOut":"","minute":"","yellows":""},{"goals":"","id":"p_1789775254757","yellows":"","pos":"LD","reds":"","offsetX":-48,"minute":"","assists":"","rating":"6.2","offsetY":-9,"subOut":""},{"goals":"","id":"p_1789775238164","yellows":"","reds":"","pos":"DEF","offsetX":-76,"minute":"","assists":"","offsetY":-11,"rating":"6.0","subOut":""},{"offsetY":-7,"rating":"6.6","subOut":"","assists":"","pos":"DEF","offsetX":-78,"id":"p_1789775247612","reds":"","minute":"","goals":"","yellows":""},{"offsetY":8,"rating":"6.6","assists":"","subOut":"","pos":"LI","offsetX":-43,"id":"p_1789775272926","minute":"","reds":"","goals":"","yellows":""},{"rating":"5.4","pos":"MI","subOut":"","yellows":"","minute":"","offsetY":3,"assists":"","goals":"","offsetX":7,"id":"p_1789775306911","reds":""},{"yellows":"","minute":"","goals":"","reds":"","id":"p_1789775282335","subOut":"","rating":"6.1","assists":"","offsetY":-3,"pos":"MCD","offsetX":-83},{"offsetX":54,"pos":"MCO","offsetY":-9,"assists":"","rating":"6.0","subOut":"","id":"p_1789775267243","goals":"","minute":"","reds":"","yellows":""},{"goals":"","offsetX":-86,"id":"p_1789777245156","assists":"","pos":"MCD","offsetY":-6,"reds":"","minute":"","yellows":"","rating":"6.7","subOut":""},{"reds":"","goals":"","id":"p_1789775296339","yellows":"","offsetX":4,"minute":"","pos":"MD","assists":"","subOut":"","offsetY":-15,"rating":"6.1"},{"assists":"","offsetY":0,"minute":"","reds":"","goals":"1","id":"p_1789775288010","subOut":"","offsetX":11,"rating":"7.5","yellows":"","pos":"DC"},{"pos":"0","reds":"","yellows":"","goals":"","offsetX":0,"rating":"","subOut":"","offsetY":0,"id":"","minute":"","assists":""},{"rating":"","offsetY":0,"subOut":"","assists":"","id":"","offsetX":0,"pos":"0","minute":"","yellows":"","goals":"","reds":""},{"reds":"","assists":"","goals":"","offsetY":0,"minute":"","subOut":"","offsetX":0,"rating":"","yellows":"","pos":"0","id":""},{"assists":"","offsetY":0,"minute":"","reds":"","goals":"","id":"","offsetX":0,"subOut":"","rating":"","yellows":"","pos":"0"},{"offsetX":0,"id":"","offsetY":0,"assists":"","subOut":"","rating":"","reds":"","minute":"","pos":"0","yellows":"","goals":""},{"offsetX":0,"offsetY":0,"assists":"","subOut":"","reds":"","rating":"","pos":"0","minute":"","id":"","goals":"","yellows":""}],"round":15,"awayId":"t2","id":"m59","lineupAway":[{"pos":"POR","yellows":"","rating":"5.5","offsetX":27,"subOut":"","goals":"","minute":"","reds":"","offsetY":-4,"assists":"","id":"p_1789758556104"},{"id":"p_1789758637752","rating":"6.9","yellows":"","subOut":"","reds":"","pos":"LD","minute":"","offsetY":3,"goals":"","assists":"","offsetX":38},{"yellows":"","reds":"","goals":"","minute":"","subOut":"","rating":"6.9","pos":"DEF","assists":"","offsetY":-2,"offsetX":92,"id":"p_1789758579203"},{"pos":"DEF","rating":"6.9","subOut":"","yellows":"","minute":"","offsetY":6,"assists":"","goals":"","offsetX":89,"reds":"","id":"p_1789775839120"},{"offsetY":20,"id":"p_1789758567289","rating":"7.1","assists":"","subOut":"","offsetX":57,"reds":"","pos":"LI","minute":"","goals":"","yellows":""},{"pos":"MD","offsetX":-9,"assists":"","goals":"","offsetY":-1,"minute":"","rating":"6.2","yellows":"","id":"p_1789758622148","subOut":"","reds":""},{"pos":"MCD","yellows":"","rating":"7.6","subOut":"","offsetX":91,"goals":"1","offsetY":8,"minute":"","reds":"","assists":"","id":"p_1789758676351"},{"assists":"4","reds":"","id":"p_1789758655992","minute":"","offsetY":-5,"goals":"1","offsetX":-35,"subOut":"","rating":"9.3","yellows":"","pos":"MCO"},{"yellows":"","minute":"","goals":"","reds":"","subOut":"","id":"p_1789775845294","rating":"7.0","assists":"","offsetY":-15,"pos":"MCD","offsetX":96},{"goals":"","pos":"MI","reds":"","yellows":"","id":"p_1789758646366","offsetX":-12,"minute":"","assists":"1","rating":"8.1","offsetY":-11,"subOut":""},{"assists":"1","goals":"6","offsetY":0,"minute":"","pos":"DC","offsetX":-16,"rating":"10","id":"p_1789758716065","reds":"","subOut":"","yellows":""},{"rating":"","offsetY":0,"subOut":"","pos":"0","assists":"","offsetX":0,"minute":"","yellows":"","id":"","reds":"","goals":""},{"yellows":"","minute":"","pos":"0","rating":"","goals":"","subOut":"","assists":"","id":"","offsetY":0,"reds":"","offsetX":0},{"pos":"0","reds":"","yellows":"","goals":"","offsetX":0,"rating":"","subOut":"","offsetY":0,"id":"","assists":"","minute":""},{"reds":"","yellows":"","offsetX":0,"id":"","goals":"","subOut":"","pos":"0","rating":"","offsetY":0,"minute":"","assists":""},{"id":"","reds":"","goals":"","yellows":"","minute":"","offsetX":0,"assists":"","pos":"0","offsetY":0,"subOut":"","rating":""},{"yellows":"","minute":"","subOut":"","rating":"","goals":"","assists":"","pos":"0","reds":"","offsetY":0,"id":"","offsetX":0}],"homeGoals":1,"mvp":"p_1789758716065","formationHome":"4-2-3-1","awayGoals":8},{"formationHome":"3-5-2","mvp":"p_1789774140350","homeGoals":4,"round":15,"id":"m60","awayGoals":0,"lineupHome":[{"reds":"","offsetY":4,"subOut":"","rating":"7.4","assists":"","offsetX":-18,"minute":"","id":"p_1789774078106","goals":"","pos":"POR","yellows":""},{"id":"p_1789774105748","assists":"","reds":"","minute":"","offsetY":15,"goals":"","subOut":"","offsetX":-51,"rating":"7.1","yellows":"","pos":"DEF"},{"reds":"","goals":"","id":"p_1789774085024","yellows":"","offsetX":-64,"minute":"","assists":"","pos":"DEF","subOut":"","offsetY":4,"rating":"7.0"},{"yellows":"","minute":"","id":"p_1789774095752","rating":"8.4","goals":"","subOut":"","pos":"DEF","assists":"","offsetY":-11,"reds":"","offsetX":-51},{"reds":"","id":"p_1789774172060","yellows":"","offsetX":-10,"subOut":"","goals":"","rating":"6.6","offsetY":-11,"pos":"MI","minute":"","assists":""},{"yellows":"","minute":"","rating":"7.1","pos":"MC","subOut":"","goals":"","id":"p_1789774132131","assists":"","offsetY":15,"reds":"","offsetX":-43},{"id":"p_1789774126201","subOut":"","reds":"","yellows":"","rating":"7.2","minute":"","offsetY":0,"goals":"1","assists":"","offsetX":60,"pos":"MCO"},{"pos":"MC","offsetX":-46,"offsetY":-25,"assists":"","rating":"7.4","subOut":"","goals":"","reds":"","minute":"","yellows":"","id":"p_1789774120097"},{"assists":"1","minute":"","offsetY":0,"reds":"","goals":"","subOut":"","offsetX":-4,"id":"p_1789774113394","rating":"8.0","yellows":"","pos":"MD"},{"yellows":"","subOut":"","reds":"","offsetX":15,"rating":"10","pos":"DC","id":"p_1789774140350","minute":"","offsetY":-2,"assists":"1","goals":"2"},{"minute":"","yellows":"","subOut":"","rating":"7.7","goals":"1","assists":"","reds":"","pos":"DC","offsetY":3,"id":"p_1789774164647","offsetX":18},{"reds":"","subOut":"Dybala","yellows":"","rating":"7.6","minute":"66","pos":"0","offsetY":0,"goals":"","assists":"1","offsetX":0,"id":"p_1789775969012"},{"reds":"","offsetX":0,"goals":"","assists":"","offsetY":0,"pos":"0","minute":"","yellows":"","id":"","subOut":"","rating":""},{"goals":"","pos":"0","yellows":"","id":"","reds":"","offsetX":0,"minute":"","assists":"","rating":"","offsetY":0,"subOut":""},{"reds":"","offsetY":0,"subOut":"","assists":"","rating":"","offsetX":0,"minute":"","goals":"","pos":"0","id":"","yellows":""},{"id":"","subOut":"","rating":"","yellows":"","minute":"","offsetY":0,"assists":"","reds":"","offsetX":0,"pos":"0","goals":""},{"id":"","reds":"","yellows":"","pos":"0","offsetX":0,"goals":"","rating":"","subOut":"","offsetY":0,"assists":"","minute":""}],"formationAway":"4-3-3","homeId":"t3","lineupAway":[{"id":"p_1789773699848","goals":"","offsetX":16,"assists":"","reds":"","offsetY":-1,"pos":"POR","minute":"","yellows":"","rating":"4.0","subOut":""},{"subOut":"","offsetY":-7,"rating":"6.5","assists":"","id":"p_1789773765743","minute":"","offsetX":6,"yellows":"","reds":"","pos":"LD","goals":""},{"id":"p_1789773733507","yellows":"","pos":"DEF","rating":"7.2","subOut":"","offsetX":69,"offsetY":-6,"goals":"","minute":"","reds":"","assists":""},{"yellows":"","pos":"DEF","goals":"","id":"p_1789773724813","minute":"","offsetX":69,"assists":"","rating":"7.1","subOut":"","offsetY":8,"reds":""},{"pos":"LI","id":"p_1789773755947","yellows":"","rating":"6.9","subOut":"","offsetX":12,"minute":"","offsetY":13,"goals":"","assists":"","reds":""},{"offsetX":4,"reds":"","offsetY":30,"assists":"","pos":"MC","subOut":"","goals":"","rating":"6.3","minute":"","id":"p_1789773786885","yellows":""},{"id":"p_1789773772738","offsetX":-59,"assists":"","goals":"","pos":"MCO","offsetY":-5,"minute":"","yellows":"","rating":"5.5","subOut":"","reds":""},{"id":"p_1789773779792","goals":"","offsetX":6,"assists":"","offsetY":-47,"reds":"","pos":"MC","minute":"","yellows":"","rating":"6.8","subOut":""},{"subOut":"","id":"p_1789773741881","rating":"6.7","yellows":"1","minute":"","offsetY":-27,"reds":"","assists":"","offsetX":-5,"goals":"","pos":"ED"},{"pos":"DC","goals":"","yellows":"","id":"p_1789773794611","minute":"","offsetX":-13,"rating":"5.2","assists":"","reds":"","subOut":"","offsetY":-2},{"id":"p_1789773801135","reds":"","offsetX":-1,"goals":"","assists":"","offsetY":28,"minute":"","yellows":"","subOut":"","pos":"EI","rating":"5.9"},{"id":"","offsetX":0,"assists":"","goals":"","offsetY":0,"pos":"0","minute":"","rating":"","yellows":"","subOut":"","reds":""},{"yellows":"","id":"","goals":"","minute":"","offsetX":0,"reds":"","pos":"0","subOut":"","assists":"","rating":"","offsetY":0},{"reds":"","assists":"","goals":"","minute":"","offsetY":0,"offsetX":0,"subOut":"","rating":"","yellows":"","pos":"0","id":""},{"assists":"","pos":"0","minute":"","offsetY":0,"goals":"","rating":"","subOut":"","offsetX":0,"yellows":"","reds":"","id":""},{"offsetY":0,"reds":"","subOut":"","rating":"","assists":"","offsetX":0,"minute":"","pos":"0","goals":"","yellows":"","id":""},{"subOut":"","rating":"","yellows":"","minute":"","pos":"0","reds":"","offsetY":0,"assists":"","offsetX":0,"goals":"","id":""}],"awayId":"t1"},{"round":16,"homeId":"t6","homeGoals":null,"awayGoals":null,"id":"m61","awayId":"t9"},{"awayId":"t5","id":"m62","awayGoals":null,"round":16,"homeGoals":null,"homeId":"t2"},{"awayGoals":null,"homeGoals":null,"homeId":"t1","awayId":"t4","round":16,"id":"m63"},{"awayGoals":null,"homeGoals":null,"awayId":"t7","round":16,"id":"m64","homeId":"t3"},{"formationHome":"4-3-3","round":17,"homeGoals":3,"homeId":"t8","lineupAway":[{"offsetX":30,"reds":"","offsetY":-4,"assists":"","id":"p_1789758556104","goals":"","subOut":"","pos":"POR","rating":"5.9","minute":"","yellows":""},{"pos":"LD","yellows":"","rating":"5.7","id":"p_1789758637752","subOut":"","offsetX":44,"reds":"","goals":"","minute":"","offsetY":3,"assists":""},{"reds":"","goals":"","offsetX":86,"assists":"","offsetY":1,"pos":"DEF","minute":"","id":"p_1789758579203","yellows":"","subOut":"","rating":"6.5"},{"reds":"","subOut":"","rating":"4.9","yellows":"1","minute":"","offsetY":12,"pos":"DEF","goals":"","assists":"","id":"p_1789775839120","offsetX":87},{"yellows":"","minute":"","pos":"LI","goals":"","rating":"7.0","subOut":"","assists":"","offsetY":20,"reds":"","id":"p_1789758567289","offsetX":55},{"goals":"","pos":"MD","offsetX":-9,"reds":"","assists":"","offsetY":-4,"minute":"","id":"p_1789758622148","yellows":"","rating":"5.9","subOut":""},{"goals":"","assists":"","offsetY":15,"id":"p_1789775845294","minute":"","offsetX":30,"pos":"MC","reds":"","rating":"6.7","subOut":"","yellows":""},{"minute":"","yellows":"","subOut":"","rating":"7.5","goals":"1","reds":"","assists":"","id":"p_1789758676351","pos":"MCO","offsetY":-5,"offsetX":119},{"rating":"7.0","subOut":"","yellows":"","id":"p_1789758655992","minute":"","pos":"MC","offsetY":-20,"assists":"1","offsetX":34,"goals":"","reds":""},{"offsetX":-15,"pos":"MI","offsetY":-5,"reds":"","assists":"","goals":"","rating":"6.3","subOut":"","id":"p_1789758646366","yellows":"","minute":""},{"offsetY":0,"subOut":"","rating":"7.9","reds":"","assists":"","offsetX":0,"minute":"","id":"p_1789758716065","goals":"1","yellows":"1","pos":"DC"},{"goals":"","offsetX":0,"id":"","assists":"","pos":"0","offsetY":0,"reds":"","minute":"","yellows":"","rating":"","subOut":""},{"yellows":"","goals":"","pos":"0","minute":"","reds":"","offsetX":0,"subOut":"","assists":"","rating":"","id":"","offsetY":0},{"rating":"","yellows":"","pos":"0","subOut":"","reds":"","minute":"","goals":"","id":"","offsetY":0,"assists":"","offsetX":0},{"offsetY":0,"rating":"","pos":"0","assists":"","subOut":"","offsetX":0,"reds":"","minute":"","goals":"","id":"","yellows":""},{"offsetY":0,"reds":"","subOut":"","rating":"","assists":"","offsetX":0,"minute":"","pos":"0","goals":"","yellows":"","id":""},{"rating":"","subOut":"","yellows":"","pos":"0","minute":"","offsetY":0,"assists":"","id":"","reds":"","goals":"","offsetX":0}],"formationAway":"4-5-1","awayId":"t2","mvp":"p_1789775480517","awayGoals":2,"lineupHome":[{"goals":"","assists":"","pos":"POR","offsetY":7,"minute":"","reds":"","rating":"6.5","offsetX":-15,"subOut":"","yellows":"","id":"p_1789775412094"},{"pos":"LI","yellows":"","goals":"","minute":"","id":"p_1789775447231","offsetX":-12,"reds":"","assists":"","rating":"7.0","subOut":"","offsetY":-15},{"id":"p_1789775428209","reds":"","yellows":"","offsetX":-58,"subOut":"","goals":"","rating":"8.6","offsetY":-4,"minute":"","pos":"DEF","assists":""},{"rating":"6.9","subOut":"","yellows":"1","pos":"DEF","minute":"","id":"p_1789777328229","offsetY":3,"assists":"","goals":"","offsetX":-51,"reds":""},{"yellows":"","subOut":"","reds":"","offsetX":-12,"pos":"LD","rating":"6.0","minute":"","id":"p_1789775438389","offsetY":14,"assists":"","goals":""},{"offsetX":-19,"id":"p_1789775453826","offsetY":48,"assists":"","subOut":"","rating":"8.7","reds":"","minute":"","pos":"MC","yellows":"","goals":"1"},{"reds":"","assists":"2","minute":"","goals":"","offsetY":-2,"offsetX":50,"subOut":"","rating":"8.4","yellows":"","pos":"MCO","id":"p_1789775462666"},{"reds":"","subOut":"","rating":"6.6","yellows":"","minute":"","offsetY":-43,"id":"p_1789777342145","goals":"","pos":"MC","assists":"","offsetX":-17},{"offsetX":-4,"assists":"","goals":"","offsetY":-37,"pos":"EI","minute":"","reds":"","yellows":"","subOut":"","rating":"7.7","id":"p_1789775487303"},{"offsetX":0,"reds":"","offsetY":0,"assists":"","id":"p_1789775480517","goals":"2","subOut":"","pos":"DC","rating":"9.1","minute":"","yellows":""},{"yellows":"","minute":"","id":"p_1789775470223","rating":"5.9","subOut":"","goals":"","pos":"ED","assists":"","offsetY":36,"reds":"","offsetX":-2},{"assists":"","minute":"","id":"","offsetY":0,"subOut":"","rating":"","offsetX":0,"goals":"","yellows":"","reds":"","pos":"0"},{"reds":"","yellows":"","minute":"","goals":"","subOut":"","rating":"","pos":"0","assists":"","offsetY":0,"offsetX":0,"id":""},{"offsetX":0,"reds":"","goals":"","id":"","assists":"","offsetY":0,"minute":"","yellows":"","pos":"0","subOut":"","rating":""},{"yellows":"","goals":"","pos":"0","minute":"","reds":"","offsetX":0,"assists":"","subOut":"","rating":"","id":"","offsetY":0},{"yellows":"","minute":"","reds":"","goals":"","id":"","subOut":"","rating":"","assists":"","offsetY":0,"pos":"0","offsetX":0},{"rating":"","offsetY":0,"subOut":"","assists":"","id":"","offsetX":0,"minute":"","pos":"0","yellows":"","goals":"","reds":""}],"id":"m65"},{"formationHome":"3-5-2","round":17,"id":"m66","homeId":"t9","mvp":"p_1789773733507","homeGoals":0,"awayId":"t1","lineupAway":[{"yellows":"","subOut":"","pos":"POR","reds":"","rating":"6.7","offsetX":18,"minute":"","offsetY":1,"assists":"","id":"p_1789773699848","goals":""},{"goals":"","id":"p_1789773765743","yellows":"","reds":"","pos":"LD","offsetX":7,"minute":"","assists":"","offsetY":-7,"rating":"7.5","subOut":""},{"goals":"","pos":"DEF","yellows":"","reds":"","id":"p_1789773724813","offsetX":56,"minute":"","assists":"","offsetY":-4,"rating":"7.4","subOut":""},{"yellows":"","minute":"","id":"p_1789773733507","rating":"8.6","goals":"","subOut":"","pos":"DEF","assists":"","offsetY":-3,"reds":"","offsetX":59},{"id":"p_1789773755947","assists":"","offsetY":10,"minute":"","reds":"","goals":"","subOut":"","offsetX":17,"rating":"6.3","yellows":"","pos":"LI"},{"offsetX":33,"offsetY":51,"assists":"","subOut":"","reds":"","pos":"MC","rating":"7.2","id":"p_1789773779792","minute":"","yellows":"","goals":""},{"reds":"","yellows":"","id":"p_1789773772738","offsetX":-59,"subOut":"","rating":"6.5","goals":"","pos":"MCO","offsetY":-3,"minute":"","assists":""},{"offsetX":31,"goals":"","reds":"","id":"p_1789773786885","assists":"","offsetY":-61,"minute":"","yellows":"","pos":"MC","subOut":"","rating":"6.8"},{"goals":"","pos":"ED","yellows":"","reds":"","offsetX":-6,"minute":"","assists":"","offsetY":-20,"rating":"5.9","id":"p_1789773741881","subOut":""},{"offsetY":-1,"rating":"6.2","assists":"","subOut":"","pos":"DC","offsetX":-27,"id":"p_1789773794611","reds":"","minute":"","goals":"","yellows":""},{"reds":"","offsetY":21,"subOut":"","rating":"6.3","assists":"","offsetX":-7,"minute":"","id":"p_1789773801135","goals":"","yellows":"","pos":"EI"},{"yellows":"","reds":"","goals":"","minute":"","subOut":"","rating":"","pos":"0","assists":"","offsetY":0,"offsetX":0,"id":""},{"offsetY":0,"rating":"","assists":"","subOut":"","offsetX":0,"pos":"0","reds":"","minute":"","id":"","goals":"","yellows":""},{"id":"","reds":"","goals":"","yellows":"","minute":"","offsetX":0,"assists":"","subOut":"","offsetY":0,"rating":"","pos":"0"},{"reds":"","yellows":"","offsetX":0,"subOut":"","goals":"","id":"","pos":"0","rating":"","offsetY":0,"minute":"","assists":""},{"offsetY":0,"subOut":"","assists":"","reds":"","rating":"","offsetX":0,"minute":"","id":"","yellows":"","goals":"","pos":"0"},{"offsetX":0,"id":"","offsetY":0,"reds":"","pos":"0","assists":"","goals":"","rating":"","subOut":"","minute":"","yellows":""}],"formationAway":"4-3-3","awayGoals":0,"lineupHome":[{"subOut":"","rating":"8.1","offsetY":1,"assists":"","minute":"","offsetX":-18,"reds":"","pos":"POR","yellows":"","id":"p_1789775584651","goals":""},{"reds":"","offsetX":-46,"goals":"","assists":"","offsetY":19,"pos":"DEF","minute":"","yellows":"","id":"p_1789775601169","subOut":"","rating":"7.0"},{"offsetX":-82,"reds":"","id":"p_1789775592282","offsetY":-6,"assists":"","subOut":"","rating":"6.9","goals":"","pos":"DEF","minute":"","yellows":""},{"id":"p_1789775611378","yellows":"","pos":"DEF","rating":"6.8","subOut":"","offsetX":-50,"goals":"","offsetY":-27,"minute":"","reds":"","assists":""},{"reds":"","yellows":"","minute":"","goals":"","subOut":"","rating":"6.4","assists":"","pos":"MI","offsetY":3,"id":"p_1789775669385","offsetX":-5},{"yellows":"","reds":"","id":"p_1789775627460","subOut":"","rating":"6.6","offsetX":-47,"pos":"MC","minute":"","offsetY":22,"assists":"","goals":""},{"id":"p_1789775636385","pos":"MCO","yellows":"","reds":"","offsetX":58,"goals":"","rating":"6.5","subOut":"","offsetY":-8,"assists":"","minute":""},{"pos":"MC","offsetX":-45,"offsetY":-28,"assists":"","rating":"6.3","subOut":"","goals":"","minute":"","reds":"","id":"p_1789777446058","yellows":""},{"offsetY":-25,"rating":"6.4","subOut":"","assists":"","offsetX":-1,"pos":"MD","id":"p_1789775621551","reds":"","minute":"","goals":"","yellows":""},{"assists":"","minute":"","pos":"DC","offsetY":4,"goals":"","rating":"5.6","subOut":"","offsetX":19,"yellows":"","id":"p_1789777453788","reds":""},{"offsetX":24,"id":"p_1789775654531","offsetY":-5,"assists":"","subOut":"","rating":"5.8","reds":"","minute":"","yellows":"","pos":"DC","goals":""},{"yellows":"","id":"","reds":"","minute":"","goals":"","subOut":"","rating":"","assists":"","offsetY":0,"offsetX":0,"pos":"0"},{"id":"","yellows":"","subOut":"","offsetX":0,"rating":"","reds":"","minute":"","offsetY":0,"pos":"0","assists":"","goals":""},{"reds":"","offsetX":0,"goals":"","assists":"","offsetY":0,"pos":"0","minute":"","id":"","yellows":"","subOut":"","rating":""},{"assists":"","minute":"","offsetY":0,"subOut":"","rating":"","goals":"","offsetX":0,"id":"","reds":"","yellows":"","pos":"0"},{"reds":"","goals":"","yellows":"","id":"","minute":"","offsetX":0,"pos":"0","assists":"","subOut":"","offsetY":0,"rating":""},{"pos":"0","id":"","reds":"","yellows":"","offsetX":0,"goals":"","rating":"","subOut":"","offsetY":0,"assists":"","minute":""}]},{"awayGoals":2,"id":"m67","formationHome":"4-3-3","homeGoals":3,"awayId":"t3","mvp":"p_1789774920173","lineupAway":[{"id":"p_1789774078106","pos":"POR","rating":"4.1","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":29,"offsetY":15},{"id":"p_1789774105748","pos":"LD","rating":"6.4","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":32,"offsetY":1},{"id":"p_1789774095752","pos":"DEF","rating":"5.6","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":93,"offsetY":-4},{"id":"p_1789774085024","pos":"DEF","rating":"5.9","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":96,"offsetY":10},{"id":"p_1789775962891","pos":"LI","rating":"7.0","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":37,"offsetY":7},{"id":"p_1789774113394","pos":"MD","rating":"8.2","minute":"","subOut":"","goals":"","assists":"1","yellows":"","reds":"","offsetX":3,"offsetY":1},{"id":"p_1789774126201","pos":"MCO","rating":"7.0","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-60,"offsetY":5},{"id":"p_1789775969012","pos":"MC","rating":"6.3","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":54,"offsetY":-4},{"id":"p_1789774132131","pos":"MCO","rating":"6.2","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-66,"offsetY":-14},{"id":"p_1789774172060","pos":"MI","rating":"6.4","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":5,"offsetY":-11},{"id":"p_1789774140350","pos":"DC","rating":"7.4","minute":"","subOut":"","goals":"1","assists":"","yellows":"","reds":"","offsetX":-12,"offsetY":6},{"id":"p_1789774164647","pos":"0","rating":"6.3","minute":"66","subOut":"Laurienté","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"p_1789774120097","pos":"0","rating":"8.6","minute":"66","subOut":"Maddison","goals":"1","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0}],"lineupHome":[{"id":"p_1789774845324","pos":"POR","rating":"6.3","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-25,"offsetY":2},{"id":"p_1789774879200","pos":"LI","rating":"6.6","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-33,"offsetY":0},{"id":"p_1789774855109","pos":"DEF","rating":"7.0","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-78,"offsetY":-7},{"id":"p_1789774864561","pos":"DEF","rating":"6.0","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-80,"offsetY":5},{"id":"p_1789774872895","pos":"LD","rating":"6.3","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-31,"offsetY":6},{"id":"p_1789774897178","pos":"MC","rating":"7.2","minute":"","subOut":"","goals":"1","assists":"","yellows":"","reds":"","offsetX":-45,"offsetY":63},{"id":"p_1789774903802","pos":"MCO","rating":"6.6","minute":"","subOut":"","goals":"","assists":"1","yellows":"","reds":"","offsetX":43,"offsetY":5},{"id":"p_1789776991799","pos":"MC","rating":"6.7","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-45,"offsetY":-49},{"id":"p_1789774926829","pos":"EI","rating":"7.1","minute":"","subOut":"","goals":"","assists":"1","yellows":"","reds":"","offsetX":0,"offsetY":-21},{"id":"p_1789774920173","pos":"DC","rating":"9.0","minute":"","subOut":"","goals":"2","assists":"","yellows":"","reds":"","offsetX":4,"offsetY":-1},{"id":"p_1789774890194","pos":"ED","rating":"5.9","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-1,"offsetY":29},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0}],"homeId":"t5","round":17,"formationAway":"4-5-1"},{"homeGoals":null,"awayId":"t7","awayGoals":null,"round":17,"id":"m68","homeId":"t4"},{"awayId":"t6","id":"m69","round":18,"homeId":"t1","homeGoals":null,"awayGoals":null},{"id":"m70","formationHome":"3-4-3","lineupHome":[{"assists":"","minute":"","offsetY":3,"subOut":"","rating":"5.2","id":"p_1789774078106","goals":"","offsetX":-25,"yellows":"","reds":"","pos":"POR"},{"rating":"6.6","pos":"DEF","subOut":"","yellows":"","minute":"","offsetY":23,"assists":"","goals":"","reds":"","offsetX":-68,"id":"p_1789774095752"},{"pos":"DEF","offsetX":-68,"goals":"","assists":"","offsetY":10,"id":"p_1789774085024","minute":"","rating":"7.1","yellows":"","reds":"","subOut":""},{"assists":"","minute":"","id":"p_1789774105748","offsetY":5,"subOut":"","rating":"6.1","goals":"","offsetX":-69,"yellows":"","reds":"","pos":"DEF"},{"goals":"","offsetX":-27,"pos":"MI","assists":"1","offsetY":-16,"reds":"","id":"p_1789774164647","minute":"","yellows":"","rating":"7.1","subOut":""},{"reds":"","assists":"","goals":"","minute":"","offsetY":-6,"offsetX":-59,"subOut":"","rating":"6.7","yellows":"","pos":"MC","id":"p_1789775969012"},{"reds":"","id":"p_1789774132131","yellows":"","offsetX":-59,"subOut":"","rating":"6.7","goals":"","offsetY":-6,"pos":"MC","minute":"","assists":""},{"offsetX":-27,"reds":"","offsetY":14,"assists":"","id":"p_1789774113394","subOut":"","goals":"","pos":"MD","rating":"7.4","minute":"","yellows":""},{"pos":"EI","yellows":"","minute":"","rating":"6.4","goals":"","subOut":"","assists":"","offsetY":-22,"reds":"","id":"p_1789774172060","offsetX":-10},{"subOut":"","rating":"6.4","yellows":"","minute":"","pos":"DC","reds":"","offsetY":0,"assists":"","id":"p_1789774140350","offsetX":9,"goals":"1"},{"id":"p_1789774126201","reds":"","goals":"","yellows":"","offsetX":-7,"minute":"","assists":"","subOut":"","offsetY":29,"rating":"6.9","pos":"ED"},{"yellows":"","subOut":"Álvaro García","pos":"0","reds":"","offsetX":0,"rating":"5.8","minute":"","id":"p_1789775962891","offsetY":0,"assists":"","goals":""},{"offsetY":0,"reds":"","subOut":"Maddison","rating":"6.2","assists":"","offsetX":0,"minute":"","pos":"0","goals":"","yellows":"","id":"p_1789774120097"},{"rating":"","subOut":"","offsetY":0,"assists":"","pos":"0","offsetX":0,"minute":"","id":"","yellows":"","goals":"","reds":""},{"rating":"","subOut":"","offsetY":0,"assists":"","pos":"0","offsetX":0,"minute":"","id":"","yellows":"","goals":"","reds":""},{"subOut":"","rating":"","offsetY":0,"assists":"","minute":"","id":"","offsetX":0,"yellows":"","reds":"","pos":"0","goals":""},{"id":"","offsetX":0,"reds":"","goals":"","assists":"","offsetY":0,"minute":"","yellows":"","subOut":"","pos":"0","rating":""}],"mvp":"p_1789777342145","awayId":"t8","lineupAway":[{"yellows":"","id":"p_1789775412094","minute":"","rating":"6.3","goals":"","subOut":"","pos":"POR","assists":"","offsetY":0,"reds":"","offsetX":0},{"offsetY":-9,"rating":"5.4","assists":"","subOut":"","offsetX":26,"pos":"LD","id":"p_1789775438389","minute":"","reds":"","goals":"","yellows":""},{"offsetX":63,"id":"p_1789775420557","offsetY":-6,"pos":"DEF","reds":"","assists":"","goals":"","rating":"7.4","subOut":"","yellows":"","minute":""},{"id":"p_1789777328229","offsetX":62,"assists":"","goals":"","offsetY":10,"minute":"","reds":"","yellows":"","subOut":"","rating":"7.3","pos":"DEF"},{"offsetY":16,"subOut":"","reds":"","rating":"6.5","assists":"","offsetX":27,"id":"p_1789775447231","minute":"","yellows":"","goals":"","pos":"LI"},{"id":"p_1789775453826","offsetX":23,"assists":"1","goals":"","pos":"MC","offsetY":37,"minute":"","yellows":"","rating":"7.4","subOut":"","reds":""},{"reds":"","goals":"","yellows":"","id":"p_1789775462666","minute":"","offsetX":-54,"pos":"MCO","assists":"","offsetY":0,"subOut":"","rating":"7.1"},{"id":"p_1789777342145","pos":"MC","yellows":"","rating":"7.8","subOut":"","offsetX":19,"minute":"","goals":"1","offsetY":-39,"assists":"","reds":""},{"assists":"1","goals":"","offsetY":-19,"id":"p_1789775470223","minute":"","pos":"ED","rating":"7.0","reds":"","offsetX":1,"subOut":"","yellows":""},{"pos":"DC","rating":"7.7","subOut":"","yellows":"","reds":"","minute":"","offsetY":3,"goals":"1","assists":"","offsetX":-12,"id":"p_1789775480517"},{"goals":"","assists":"","offsetY":31,"minute":"","pos":"EI","rating":"6.3","id":"p_1789775487303","offsetX":2,"reds":"","subOut":"","yellows":""},{"offsetX":0,"reds":"","offsetY":0,"assists":"","id":"p_1789777334758","goals":"","subOut":"L. Hernández","rating":"5.8","pos":"0","minute":"65","yellows":""},{"goals":"","pos":"0","reds":"","yellows":"","offsetX":0,"minute":"","id":"","assists":"","rating":"","offsetY":0,"subOut":""},{"offsetX":0,"pos":"0","offsetY":0,"reds":"","assists":"","goals":"","id":"","rating":"","subOut":"","yellows":"","minute":""},{"offsetY":0,"pos":"0","rating":"","assists":"","subOut":"","offsetX":0,"reds":"","minute":"","goals":"","yellows":"","id":""},{"reds":"","offsetY":0,"subOut":"","assists":"","rating":"","offsetX":0,"minute":"","id":"","goals":"","yellows":"","pos":"0"},{"id":"","yellows":"","pos":"0","rating":"","subOut":"","offsetX":0,"goals":"","minute":"","offsetY":0,"reds":"","assists":""}],"homeGoals":1,"homeId":"t3","formationAway":"4-3-3","awayGoals":2,"round":18},{"homeGoals":2,"formationHome":"3-4-3","lineupAway":[{"id":"p_1789775584651","pos":"POR","rating":"6.3","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":29,"offsetY":0},{"id":"p_1789775621551","pos":"DEF","rating":"7.5","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":32,"offsetY":30},{"id":"p_1789775592282","pos":"DEF","rating":"7.2","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":85,"offsetY":2},{"id":"p_1789775601169","pos":"DEF","rating":"7.1","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":39,"offsetY":-27},{"id":"p_1789775662456","pos":"MD","rating":"6.5","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-6,"offsetY":5},{"id":"p_1789775636385","pos":"MC","rating":"6.7","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":42,"offsetY":7},{"id":"p_1789777446058","pos":"MCO","rating":"6.8","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-44,"offsetY":-4},{"id":"p_1789775627460","pos":"MC","rating":"7.2","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":42,"offsetY":-36},{"id":"p_1789775669385","pos":"MI","rating":"6.6","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-2,"offsetY":-20},{"id":"p_1789777453788","pos":"DC","rating":"9.6","minute":"","subOut":"","goals":"2","assists":"","yellows":"","reds":"","offsetX":-7,"offsetY":21},{"id":"p_1789775654531","pos":"DC","rating":"8.2","minute":"","subOut":"","goals":"","assists":"2","yellows":"","reds":"","offsetX":-5,"offsetY":-8},{"id":"p_1789775646388","pos":"0","rating":"6.4","minute":"45","subOut":"Isco","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0}],"lineupHome":[{"id":"p_1789775231868","pos":"POR","rating":"5.8","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-24,"offsetY":-2},{"id":"p_1789775238164","pos":"DEF","rating":"7.0","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-45,"offsetY":28},{"id":"p_1789775261127","pos":"DEF","rating":"6.2","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-81,"offsetY":4},{"id":"p_1789775247612","pos":"DEF","rating":"6.7","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-52,"offsetY":-18},{"id":"p_1789775254757","pos":"MI","rating":"6.0","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":2,"offsetY":7},{"id":"p_1789775306911","pos":"MCO","rating":"6.9","minute":"","subOut":"","goals":"1","assists":"","yellows":"","reds":"","offsetX":65,"offsetY":12},{"id":"p_1789775282335","pos":"MC","rating":"6.1","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-57,"offsetY":-63},{"id":"p_1789775267243","pos":"MC","rating":"7.4","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":60,"offsetY":-23},{"id":"p_1789775272926","pos":"MCO","rating":"7.6","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-59,"offsetY":-107},{"id":"p_1789775296339","pos":"MD","rating":"6.4","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":-6,"offsetY":-86},{"id":"p_1789775288010","pos":"DC","rating":"8.0","minute":"","subOut":"","goals":"1","assists":"1","yellows":"","reds":"","offsetX":21,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0},{"id":"","pos":"0","rating":"","minute":"","subOut":"","goals":"","assists":"","yellows":"","reds":"","offsetX":0,"offsetY":0}],"id":"m71","awayId":"t9","mvp":"p_1789777453788","awayGoals":2,"round":18,"formationAway":"3-5-2","homeId":"t7"},{"round":18,"awayId":"t5","homeId":"t4","awayGoals":null,"id":"m72","homeGoals":null}],"name":"2026-27"}],"playerAwards":{"p_1789777103078":[{"id":"award-1790652634338-qq9rxv","title":"UEFA Champions League winner","times":1,"trophyImg":"https://img.a.transfermarkt.technology/erfolge/medium/4.png?lm=4711","createdAt":"2026-09-29T03:30:34.338Z","entries":[{"id":"awardrow-1790893694870-zbwy87","season":"26-27","detail":"Real Madrid CF","iconImg":""}]}],"p_1789775073065":[{"id":"award-1790652503202-0mquus","title":"UEFA Champions League winner","times":1,"trophyImg":"https://img.a.transfermarkt.technology/erfolge/medium/4.png?lm=4711","createdAt":"2026-09-29T03:28:23.202Z","entries":[{"id":"awardrow-1790893646745-d9r5wj","season":"26-27","detail":"Real Madrid CF","iconImg":""}]}],"p_1789775039411":[{"id":"award-1790652412096-wclk0x","title":"UEFA Champions League winner","times":1,"trophyImg":"https://img.a.transfermarkt.technology/erfolge/medium/4.png?lm=4711","createdAt":"2026-09-29T03:26:52.096Z","entries":[{"id":"awardrow-1790893605321-zfwbjb","season":"26-27","detail":"Real Madrid CF","iconImg":""}]}],"p_1789777091492":[{"id":"award-1790652596459-g2ei4f","title":"UEFA Champions League winner","times":1,"trophyImg":"https://img.a.transfermarkt.technology/erfolge/medium/4.png?lm=4711","createdAt":"2026-09-29T03:29:56.459Z","entries":[{"id":"awardrow-1790893683843-9lrwcj","season":"26-27","detail":"Real Madrid CF","iconImg":""}]}],"p_1789774920173":[{"id":"award-1790652075005-x31g2g","title":"Máximo goleador","times":1,"trophyImg":"https://img.a.transfermarkt.technology/titel/medium/5.png?lm=4711","createdAt":"2026-09-29T03:21:15.005Z","entries":[{"id":"awardrow-1790903851565-ejnk68","season":"2026-27","detail":"Champions League - 18 goles","iconImg":"https://img.a.transfermarkt.technology/logo/tiny/cl.png?lm=1789377130"}]}],"p_1789777081126":[{"id":"award-1790652578313-ikhixi","title":"UEFA Champions League winner","times":1,"trophyImg":"https://img.a.transfermarkt.technology/erfolge/medium/4.png?lm=4711","createdAt":"2026-09-29T03:29:38.313Z","entries":[{"id":"awardrow-1790893677994-hgu67z","season":"26-27","detail":"Real Madrid CF","iconImg":""}]}],"p_1789775059509":[{"id":"award-1790652468614-ea5at6","title":"UEFA Champions League winner","times":1,"trophyImg":"https://img.a.transfermarkt.technology/erfolge/medium/4.png?lm=4711","createdAt":"2026-09-29T03:27:48.614Z","entries":[{"id":"awardrow-1790893624204-uempcb","season":"26-27","detail":"Real Madrid CF","iconImg":""}]}],"p_1789775096290":[{"id":"award-1790652547024-k3luoq","title":"UEFA Champions League winner","times":1,"trophyImg":"https://img.a.transfermarkt.technology/erfolge/medium/4.png?lm=4711","createdAt":"2026-09-29T03:29:07.024Z","entries":[{"id":"awardrow-1790893665577-wnk1m5","season":"26-27","detail":"Real Madrid CF","iconImg":""}]}],"p_1789775018408":[{"id":"award-1790652333345-mu7zd8","title":"UEFA Champions League winner","times":1,"trophyImg":"https://img.a.transfermarkt.technology/erfolge/medium/4.png?lm=4711","createdAt":"2026-09-29T03:25:33.345Z","entries":[{"id":"awardrow-1790905261896-k5fis2","season":"26-27","detail":"Real Madrid CF","iconImg":"https://a.espncdn.com/i/teamlogos/soccer/500-dark/86.png"}]}],"p_1789775048962":[{"id":"award-1790652429590-88hhy2","title":"UEFA Champions League winner","times":1,"trophyImg":"https://img.a.transfermarkt.technology/erfolge/medium/4.png?lm=4711","createdAt":"2026-09-29T03:27:09.590Z","entries":[{"id":"awardrow-1790893614832-be87ax","season":"26-27","detail":"Real Madrid CF","iconImg":""}]}],"p_1789777113524":[{"id":"award-1790652651400-1xtdwx","title":"UEFA Champions League winner","times":1,"trophyImg":"https://img.a.transfermarkt.technology/erfolge/medium/4.png?lm=4711","createdAt":"2026-09-29T03:30:51.400Z","entries":[{"id":"awardrow-1790893700346-gljmq3","season":"26-27","detail":"Real Madrid CF","iconImg":""}]}],"p_1789775107003":[{"id":"award-1790652562639-9yqhtd","title":"UEFA Champions League winner","times":1,"trophyImg":"https://img.a.transfermarkt.technology/erfolge/medium/4.png?lm=4711","createdAt":"2026-09-29T03:29:22.639Z","entries":[{"id":"awardrow-1790893671554-9cotqv","season":"26-27","detail":"Real Madrid CF","iconImg":""}]}],"p_1789775025113":[{"id":"award-1790652359355-tvfs9p","title":"UEFA Champions League winner","times":1,"trophyImg":"https://img.a.transfermarkt.technology/erfolge/medium/4.png?lm=4711","createdAt":"2026-09-29T03:25:59.355Z","entries":[{"id":"awardrow-1790893590629-ai916b","season":"26-27","detail":"Real Madrid CF","iconImg":""}]}],"p_1789775078995":[{"id":"award-1790652517041-ujil1u","title":"UEFA Champions League winner","times":1,"trophyImg":"https://img.a.transfermarkt.technology/erfolge/medium/4.png?lm=4711","createdAt":"2026-09-29T03:28:37.041Z","entries":[{"id":"awardrow-1790893652308-5qvgow","season":"26-27","detail":"Real Madrid CF","iconImg":""}]}],"p_1789775066982":[{"id":"award-1790652487883-x73g3j","title":"UEFA Champions League winner","times":1,"trophyImg":"https://img.a.transfermarkt.technology/erfolge/medium/4.png?lm=4711","createdAt":"2026-09-29T03:28:07.883Z","entries":[{"id":"awardrow-1790893632764-px57vp","season":"26-27","detail":"Real Madrid CF","iconImg":""}]}],"p_1789777097695":[{"id":"award-1790652613862-ikwqgp","title":"UEFA Champions League winner","times":1,"trophyImg":"https://img.a.transfermarkt.technology/erfolge/medium/4.png?lm=4711","createdAt":"2026-09-29T03:30:13.862Z","entries":[{"id":"awardrow-1790893690904-wlaqkb","season":"26-27","detail":"Real Madrid CF","iconImg":""}]}],"p_1789775087509":[{"id":"award-1790652532421-5s66dx","title":"UEFA Champions League winner","times":1,"trophyImg":"https://img.a.transfermarkt.technology/erfolge/medium/4.png?lm=4711","createdAt":"2026-09-29T03:28:52.421Z","entries":[{"id":"awardrow-1790893659286-kor82k","season":"26-27","detail":"Real Madrid CF","iconImg":""}]}],"p_1789777120874":[{"id":"award-1790652666193-7w5m1z","title":"UEFA Champions League winner","times":1,"trophyImg":"https://img.a.transfermarkt.technology/erfolge/medium/4.png?lm=4711","createdAt":"2026-09-29T03:31:06.193Z","entries":[{"id":"awardrow-1790893705930-nk0mpn","season":"26-27","detail":"Real Madrid CF","iconImg":""}]}]},"version":2,"teamTrophies":{"t1":[],"t2":[],"t6":[{"id":"teamtrophy-1790898548084-mm61qw","title":"Champions League","season":"2026-27","detail":"","trophyImg":"https://img.a.transfermarkt.technology/erfolge/header/4.png?lm=4711","createdAt":"2026-10-01T23:49:08.084Z"}],"t5":[],"club-1790899058699-pow0pq":[],"t3":[],"t8":[],"t9":[],"t7":[],"t4":[]},"playerProfiles":{}};
        let rootState = null;
        let appState = {
            id: null,
            name: '',
            teams: [],
            matches: [],
            bracket: null,
            bracketEditions: [],
            activeBracketId: null,
            matchdayMvps: {},
            transfers: [],
            disciplinaryCards: []
        };
        let currentMatchday = 1;
        let selectedClubTeamId = null;
        let clubSubtab = 'resumen';
        let clubPhaseFilter = 'todos';

        const CLUB_MUSIC_VOLUME_KEY = 'ligaPyaClubMusicVolume';
        const CLUB_MUSIC_MUTED_KEY = 'ligaPyaClubMusicMuted';
        const clubMusicAudio = new Audio();
        clubMusicAudio.preload = 'auto';
        clubMusicAudio.playsInline = true;

        let clubMusicCurrentTeamId = null;
        let clubMusicCurrentUrl = '';
        let clubMusicPendingStart = 0;
        let clubMusicUserPaused = false;
        let clubMusicSelectedFile = null;
        let clubMusicPreviewAudio = null;
        let clubMusicPreviewObjectUrl = null;

        const savedClubMusicVolume = Number(localStorage.getItem(CLUB_MUSIC_VOLUME_KEY));
        const initialClubMusicVolume = Number.isFinite(savedClubMusicVolume)
            ? Math.min(1, Math.max(0, savedClubMusicVolume))
            : 0.18;

        // La música entra con sonido. El mute es solo temporal para la sesión actual.
        const initialClubMusicMuted = false;

        clubMusicAudio.volume = initialClubMusicVolume;
        clubMusicAudio.muted = false;
        let currentTrophyTeamId = null;
        let editingTeamTrophyId = null;
        let unsubscribe = null;
        let isEditingFixture = false;
        
        let supabase;
        let auth;
        let currentUser = null;
        let storage;
        let isAdmin = false;
        let isApplyingRemoteState = false;
        let lastCloudSnapshot = null;
        let lastCloudSnapshotSignature = '';
        let lastCloudMergeBaseline = null;
        let cloudDataNeedsRestore = false;
        let supabaseWriteQueue = Promise.resolve();
        const queuedCloudWritePromises = new Map();
        const recentLocalWriteSignatures = new Map();
        let autoSaveResultsTimer = null;
        let adminGuardsInstalled = false;

        const loadingScreen = document.getElementById('loading-screen');
        const standingsBody = document.getElementById('standings-body');
        const matchdaySelect = document.getElementById('matchday-select');
        const matchesContainer = document.getElementById('matches-container');
        const restingTeamContainer = document.getElementById('resting-team-container');
        const teamsGrid = document.getElementById('teams-grid');
        const bracketContainer = document.getElementById('bracket-container'); 

        function makeId(prefix) {
            return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
        }

        function deepClone(value) {
            return JSON.parse(JSON.stringify(value));
        }

        function getCurrentSeasonLabel() {
            const now = new Date();
            const year = now.getFullYear();
            const startYear = now.getMonth() >= 6 ? year : year - 1;
            return `${startYear}-${String(startYear + 1).slice(-2)}`;
        }

        function suggestNextSeasonName() {
            const currentName = appState?.name || '';
            const match = currentName.match(/^(\d{4})[-\/]?(\d{2}|\d{4})$/);
            if (match) {
                const nextStart = parseInt(match[1], 10) + 1;
                return `${nextStart}-${String(nextStart + 1).slice(-2)}`;
            }
            return getCurrentSeasonLabel();
        }

        function generateRoundRobinMatches(teams) {
            const ids = (teams || []).map(t => t.id).filter(Boolean);
            if (ids.length < 2) return [];

            const rotation = [...ids];
            if (rotation.length % 2 !== 0) rotation.push('BYE');
            const teamCount = rotation.length;
            const roundsPerLeg = teamCount - 1;
            const matches = [];
            let matchId = 1;

            for (let round = 0; round < roundsPerLeg; round++) {
                for (let i = 0; i < teamCount / 2; i++) {
                    let home = rotation[i];
                    let away = rotation[teamCount - 1 - i];
                    if (round % 2 === 1 && i === 0) [home, away] = [away, home];
                    if (home !== 'BYE' && away !== 'BYE') {
                        matches.push({
                            id: `m${matchId++}`,
                            round: round + 1,
                            homeId: home,
                            awayId: away,
                            homeGoals: null,
                            awayGoals: null,
                            mvp: null
                        });
                    }
                }
                rotation.splice(1, 0, rotation.pop());
            }

            const firstLeg = matches.map(m => ({ ...m }));
            firstLeg.forEach(m => {
                matches.push({
                    id: `m${matchId++}`,
                    round: m.round + roundsPerLeg,
                    homeId: m.awayId,
                    awayId: m.homeId,
                    homeGoals: null,
                    awayGoals: null,
                    mvp: null
                });
            });
            return matches;
        }

        function createDomesticCompetition(id, name, teams = [], options = {}) {
            const teamIds = (teams || []).map(team => team.id).filter(Boolean);
            const qualification = options.qualificationSlots && typeof options.qualificationSlots === 'object'
                ? options.qualificationSlots
                : { champions: id === 'liga1' ? 4 : 0, europa: id === 'liga1' ? 2 : 0, relegation: id === 'liga1' ? 1 : 0 };

            return {
                id,
                name,
                participantCount: teamIds.length,
                teamIds,
                matches: Array.isArray(options.matches) ? options.matches : generateRoundRobinMatches(teams),
                matchdayMvps: options.matchdayMvps && typeof options.matchdayMvps === 'object' ? options.matchdayMvps : {},
                qualificationSlots: {
                    champions: Math.max(0, parseInt(qualification.champions, 10) || 0),
                    europa: Math.max(0, parseInt(qualification.europa, 10) || 0),
                    relegation: id === 'liga1'
                        ? Math.max(0, parseInt(qualification.relegation, 10) || 1)
                        : 0
                }
            };
        }

        function normalizeDomesticCompetition(comp, fallbackId, fallbackName, league) {
            const teamIdSet = new Set((league.teams || []).map(team => team.id));
            const rawIds = Array.isArray(comp?.teamIds) ? comp.teamIds : [];
            const teamIds = [...new Set(rawIds.filter(id => teamIdSet.has(id)))];
            const qualification = comp?.qualificationSlots && typeof comp.qualificationSlots === 'object'
                ? comp.qualificationSlots
                : { champions: fallbackId === 'liga1' ? 4 : 0, europa: fallbackId === 'liga1' ? 2 : 0, relegation: fallbackId === 'liga1' ? 1 : 0 };

            return {
                id: comp?.id || fallbackId,
                name: comp?.name || fallbackName,
                participantCount: Number.isFinite(parseInt(comp?.participantCount, 10))
                    ? Math.max(0, parseInt(comp.participantCount, 10))
                    : teamIds.length,
                teamIds,
                matches: Array.isArray(comp?.matches) ? comp.matches : [],
                matchdayMvps: comp?.matchdayMvps && typeof comp.matchdayMvps === 'object' ? comp.matchdayMvps : {},
                qualificationSlots: fallbackId === 'liga2'
                    ? { champions: 0, europa: 0, relegation: 0 }
                    : {
                        champions: Math.max(0, parseInt(qualification.champions, 10) || 0),
                        europa: Math.max(0, parseInt(qualification.europa, 10) || 0),
                        relegation: Math.max(0, parseInt(qualification.relegation, 10) || 1)
                    }
            };
        }

        function getDomesticCompetition(league = appState, competitionId = null) {
            if (!league || !Array.isArray(league.domesticLeagues)) return null;
            const wanted = competitionId || league.activeDomesticLeagueId || 'liga1';
            return league.domesticLeagues.find(comp => comp.id === wanted) || league.domesticLeagues[0] || null;
        }

        function getActiveDomesticCompetition(league = appState) {
            return getDomesticCompetition(league, league?.activeDomesticLeagueId);
        }

        function getDomesticTeams(league = appState, competitionId = null) {
            if (!league) return [];
            const competition = getDomesticCompetition(league, competitionId);
            if (!competition) return [];
            const idSet = new Set(competition.teamIds || []);
            return (league.teams || []).filter(team => idSet.has(team.id));
        }

        function getActiveDomesticTeams() {
            return getDomesticTeams(appState, appState?.activeDomesticLeagueId);
        }

        function syncActiveDomesticCompetition(league = appState) {
            if (!league) return;
            const competition = getActiveDomesticCompetition(league);
            if (!competition) return;

            // Varias funciones antiguas reasignan estos campos. Antes de guardar/cambiar
            // de división los devolvemos a su competencia correspondiente.
            competition.matches = Array.isArray(league.matches) ? league.matches : [];
            competition.matchdayMvps = league.matchdayMvps && typeof league.matchdayMvps === 'object'
                ? league.matchdayMvps
                : {};
            competition.qualificationSlots = league.qualificationSlots && typeof league.qualificationSlots === 'object'
                ? league.qualificationSlots
                : competition.qualificationSlots;
            competition.participantCount = Array.isArray(competition.teamIds) ? competition.teamIds.length : 0;
        }

        function bindDomesticCompetition(league = appState, competitionId = null) {
            if (!league || !Array.isArray(league.domesticLeagues)) return null;

            const competition = getDomesticCompetition(league, competitionId);
            if (!competition) return null;

            league.activeDomesticLeagueId = competition.id;
            league.matches = competition.matches;
            league.matchdayMvps = competition.matchdayMvps;
            league.qualificationSlots = competition.qualificationSlots;
            return competition;
        }

        function normalizeDomesticLeagues(league, legacyMatches, legacyMatchdayMvps, legacyQualification) {
            if (!Array.isArray(league.domesticLeagues) || league.domesticLeagues.length === 0) {
                // Migración segura: todo lo que ya existía pasa a Liga 1.
                const liga1 = createDomesticCompetition('liga1', 'Liga 1', league.teams || [], {
                    matches: Array.isArray(legacyMatches) ? legacyMatches : [],
                    matchdayMvps: legacyMatchdayMvps || {},
                    qualificationSlots: legacyQualification || { champions: 4, europa: 2 }
                });
                const liga2 = createDomesticCompetition('liga2', 'Liga 2', [], {
                    matches: [],
                    matchdayMvps: {},
                    qualificationSlots: { champions: 0, europa: 0, relegation: 0 }
                });
                league.domesticLeagues = [liga1, liga2];
                league.activeDomesticLeagueId = 'liga1';
            } else {
                const byId = new Map((league.domesticLeagues || []).map(comp => [comp?.id, comp]));
                const liga1Raw = byId.get('liga1') || league.domesticLeagues[0] || {};
                const liga2Raw = byId.get('liga2') || {};
                league.domesticLeagues = [
                    normalizeDomesticCompetition(liga1Raw, 'liga1', 'Liga 1', league),
                    normalizeDomesticCompetition(liga2Raw, 'liga2', 'Liga 2', league)
                ];
                if (!league.domesticLeagues.some(comp => comp.id === league.activeDomesticLeagueId)) {
                    league.activeDomesticLeagueId = 'liga1';
                }
            }

            bindDomesticCompetition(league, league.activeDomesticLeagueId || 'liga1');
        }

        function normalizeEditionInitialTies(value, fallback = 4) {
            const parsed = parseInt(value, 10);
            return [1, 2, 4, 8].includes(parsed) ? parsed : fallback;
        }

        const PRELIMINARY_BRACKET_FORMAT = 'prelim12';

        function normalizeBracketFormat(value, fallback = '4') {
            const raw = String(value ?? '').trim().toLowerCase();
            if (['prelim12', 'preliminar', 'prelim', 'pre', 'p', '12'].includes(raw)) {
                return PRELIMINARY_BRACKET_FORMAT;
            }

            const parsed = parseInt(raw, 10);
            if ([1, 2, 4, 8].includes(parsed)) return String(parsed);

            const fallbackRaw = String(fallback ?? '4').trim().toLowerCase();
            if (['prelim12', 'preliminar', 'prelim', 'pre', 'p', '12'].includes(fallbackRaw)) {
                return PRELIMINARY_BRACKET_FORMAT;
            }

            const fallbackParsed = parseInt(fallbackRaw, 10);
            return [1, 2, 4, 8].includes(fallbackParsed) ? String(fallbackParsed) : '4';
        }

        function getBracketFormatTeamCount(format) {
            const normalized = normalizeBracketFormat(format);
            return normalized === PRELIMINARY_BRACKET_FORMAT
                ? 12
                : normalizeEditionInitialTies(normalized, 4) * 2;
        }

        function getBracketFormatLabel(format) {
            const normalized = normalizeBracketFormat(format);
            if (normalized === PRELIMINARY_BRACKET_FORMAT) {
                return 'Preliminar · 4 llaves · 12 equipos';
            }
            const ties = normalizeEditionInitialTies(normalized, 4);
            return `${ties} llave${ties === 1 ? '' : 's'} · ${ties * 2} equipos`;
        }

        function createBracketEdition(name = 'Champions League', bracketData = null, formatOrInitialTies = 4) {
            const dataFormat = bracketData
                ? getBracketFormat(bracketData)
                : normalizeBracketFormat(formatOrInitialTies, '4');
            const data = bracketData || initDefaultBracket(dataFormat);
            const dataInitialTies = dataFormat === PRELIMINARY_BRACKET_FORMAT
                ? 4
                : normalizeEditionInitialTies(dataFormat, 4);

            data.format = dataFormat;
            data.initialTies = dataInitialTies;

            return {
                id: makeId('elim'),
                name: name || 'Eliminatoria',
                createdAt: new Date().toISOString(),
                background: '',
                format: dataFormat,
                initialTies: dataInitialTies,
                data
            };
        }

        function createLeagueState(name, teams = []) {
            const copiedTeams = deepClone(teams || []).map(t => ({ ...t, clubKey: t.clubKey || t.id || makeId('club'), players: t.players || [] }));
            const firstEdition = createBracketEdition('Champions League');

            const liga1 = createDomesticCompetition('liga1', 'Liga 1', copiedTeams, {
                qualificationSlots: {
                    champions: Math.min(4, copiedTeams.length),
                    europa: Math.min(2, Math.max(0, copiedTeams.length - Math.min(4, copiedTeams.length))),
                    relegation: copiedTeams.length > 0 ? 1 : 0
                }
            });
            const liga2 = createDomesticCompetition('liga2', 'Liga 2', [], {
                qualificationSlots: { champions: 0, europa: 0, relegation: 0 }
            });

            return {
                id: makeId('liga'),
                name: name || getCurrentSeasonLabel(),
                createdAt: new Date().toISOString(),
                teams: copiedTeams,
                domesticLeagues: [liga1, liga2],
                activeDomesticLeagueId: 'liga1',

                // Compatibilidad con el resto del código: estos campos apuntan
                // a la liga doméstica activa.
                matches: liga1.matches,
                matchdayMvps: liga1.matchdayMvps,
                qualificationSlots: liga1.qualificationSlots,

                transfers: [],
                disciplinaryCards: [],
                freeAgents: [],
                bracketEditions: [firstEdition],
                activeBracketId: firstEdition.id,
                bracket: firstEdition.data
            };
        }

        function generateDefaultData() {
            const defaultTeams = Array.from({length: 9}, (_, i) => ({
                id: `t${i+1}`,
                name: `Equipo ${i+1}`,
                logo: `https://placehold.co/100x100/10b981/ffffff?text=E${i+1}&font=Montserrat`,
                clubKey: makeId('club'),
                players: []
            }));
            return createLeagueState(getCurrentSeasonLabel(), defaultTeams);
        }

        const normalizedLeagueRuntimeCache = new WeakSet();

        function normalizeFreeAgentName(value = '') {
            return String(value || '')
                .normalize("NFD")
                .replace(/[\u0300-\u036f]/g, "")
                .toLowerCase()
                .replace(/\s+/g, ' ')
                .trim();
        }

        function ensureLeagueFreeAgents(league) {
            if (!league) return [];
            if (!Array.isArray(league.freeAgents)) league.freeAgents = [];

            const unique = new Map();
            league.freeAgents.forEach(player => {
                if (!player?.id) return;
                unique.set(player.id, {
                    ...player,
                    name: player.name || 'Jugador',
                    num: player.num || '',
                    img: player.img || ''
                });
            });

            league.freeAgents = [...unique.values()];
            return league.freeAgents;
        }

        function findLeaguePlayerSnapshot(league, playerId, playerName = '') {
            if (!league) return null;

            const freeAgents = ensureLeagueFreeAgents(league);
            const normalizedName = normalizeFreeAgentName(playerName);

            if (playerId) {
                for (const team of (league.teams || [])) {
                    const found = (team.players || []).find(player => player?.id === playerId);
                    if (found) return { ...found };
                }
                const free = freeAgents.find(player => player?.id === playerId);
                if (free) return { ...free };
            }

            if (normalizedName) {
                for (const team of (league.teams || [])) {
                    const found = (team.players || []).find(player =>
                        normalizeFreeAgentName(player?.name) === normalizedName
                    );
                    if (found) return { ...found };
                }
                const free = freeAgents.find(player =>
                    normalizeFreeAgentName(player?.name) === normalizedName
                );
                if (free) return { ...free };
            }

            return null;
        }

        function removePlayerFromAllLeagueRosters(league, playerId) {
            if (!league || !playerId) return;
            (league.teams || []).forEach(team => {
                if (!Array.isArray(team.players)) team.players = [];
                team.players = team.players.filter(player => player?.id !== playerId);
            });
            const freeAgents = ensureLeagueFreeAgents(league);
            league.freeAgents = freeAgents.filter(player => player?.id !== playerId);
        }

        function ensureTransferPlayerIdentity(league, transfer) {
            if (!league || !transfer) return null;

            let player = findLeaguePlayerSnapshot(league, transfer.playerId, transfer.playerName);

            if (!player) {
                const id = transfer.playerId || `p_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
                player = {
                    id,
                    name: transfer.playerName || 'Jugador',
                    num: '',
                    img: transfer.playerImg || ''
                };
            }

            if (!player.id) player.id = transfer.playerId || `p_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
            if (transfer.playerName) player.name = transfer.playerName;
            if (transfer.playerImg) player.img = transfer.playerImg;

            transfer.playerId = player.id;
            return player;
        }

        function applyTransferDestinationToRoster(league, transfer) {
            if (!league || !transfer?.toTeamId) return { moved: false, player: null, freeAgent: false };

            const player = ensureTransferPlayerIdentity(league, transfer);
            if (!player?.id) return { moved: false, player: null, freeAgent: false };

            const isFreeAgent = transfer.toTeamId === '__free_agent__';
            const destination = isFreeAgent
                ? null
                : (league.teams || []).find(team => team.id === transfer.toTeamId);

            if (!isFreeAgent && !destination) {
                return { moved: false, player, freeAgent: false };
            }

            removePlayerFromAllLeagueRosters(league, player.id);

            if (isFreeAgent) {
                const freeAgents = ensureLeagueFreeAgents(league);
                freeAgents.push({
                    ...player,
                    name: transfer.playerName || player.name || 'Jugador',
                    img: transfer.playerImg || player.img || ''
                });
                league.freeAgents = freeAgents;
                return { moved: true, player, freeAgent: true };
            }

            if (!Array.isArray(destination.players)) destination.players = [];
            destination.players.push({
                ...player,
                name: transfer.playerName || player.name || 'Jugador',
                img: transfer.playerImg || player.img || ''
            });

            return { moved: true, player, freeAgent: false };
        }

        function getLatestPlayerTransfer(league, playerId, playerName = '') {
            const normalizedName = normalizeFreeAgentName(playerName);
            const candidates = (league?.transfers || []).filter(transfer => {
                if (playerId && transfer?.playerId) return transfer.playerId === playerId;
                return normalizedName &&
                    normalizeFreeAgentName(transfer?.playerName) === normalizedName;
            });

            return candidates.sort((a, b) =>
                new Date(b.announcedAt || b.createdAt || 0).getTime() -
                new Date(a.announcedAt || a.createdAt || 0).getTime()
            )[0] || null;
        }

        function reconcilePlayerRosterFromLatestTransfer(league, playerId, playerName = '', fallbackTransfer = null) {
            const latest = getLatestPlayerTransfer(league, playerId, playerName);
            if (latest) return applyTransferDestinationToRoster(league, latest);
            if (fallbackTransfer) return applyTransferDestinationToRoster(league, fallbackTransfer);
            return { moved: false, player: findLeaguePlayerSnapshot(league, playerId, playerName), freeAgent: false };
        }

        function migrateLeagueFreeAgentRoster(league) {
            if (!league) return;
            ensureLeagueFreeAgents(league);

            // Resolver IDs antiguos por nombre cuando sea posible.
            (league.transfers || []).forEach(transfer => {
                if (transfer?.playerId) return;
                const snapshot = findLeaguePlayerSnapshot(league, '', transfer?.playerName || '');
                if (snapshot?.id) transfer.playerId = snapshot.id;
            });

            const latestByPlayer = new Map();
            [...(league.transfers || [])]
                .sort((a, b) =>
                    new Date(a.announcedAt || a.createdAt || 0).getTime() -
                    new Date(b.announcedAt || b.createdAt || 0).getTime()
                )
                .forEach(transfer => {
                    const key = transfer?.playerId || `name:${normalizeFreeAgentName(transfer?.playerName)}`;
                    if (!key || key === 'name:') return;
                    latestByPlayer.set(key, transfer);
                });

            latestByPlayer.forEach(transfer => {
                const player = ensureTransferPlayerIdentity(league, transfer);
                if (!player?.id) return;

                // Migración fuerte solo para casos cuyo último movimiento termina
                // en AGENTE LIBRE: corrige exactamente jugadores que seguían
                // apareciendo en su club anterior.
                if (transfer.toTeamId === '__free_agent__') {
                    applyTransferDestinationToRoster(league, transfer);
                    return;
                }

                // Si ya estaba guardado en el roster de agentes libres pero su
                // último movimiento vuelve a un club, sacarlo de AL. Solo añadimos
                // al destino si no aparece ya en ninguna plantilla normal.
                const freeAgents = ensureLeagueFreeAgents(league);
                const wasFree = freeAgents.some(item => item.id === player.id);
                if (!wasFree) return;

                league.freeAgents = freeAgents.filter(item => item.id !== player.id);
                const alreadyInTeam = (league.teams || []).some(team =>
                    (team.players || []).some(item => item.id === player.id)
                );
                const destination = (league.teams || []).find(team => team.id === transfer.toTeamId);
                if (!alreadyInTeam && destination) {
                    if (!Array.isArray(destination.players)) destination.players = [];
                    destination.players.push(player);
                }
            });
        }

        function normalizeLeagueState(league) {
            league = league || {};
            league.id = league.id || makeId('liga');
            league.name = league.name || getCurrentSeasonLabel();
            league.createdAt = league.createdAt || new Date().toISOString();
            league.teams = Array.isArray(league.teams) ? league.teams : [];
            league.teams.forEach(t => {
                if (!t.clubKey) t.clubKey = t.id || makeId('club');
                if (!Array.isArray(t.players)) t.players = [];
            });
            ensureLeagueFreeAgents(league);
            const legacyMatches = Array.isArray(league.matches) ? league.matches : [];
            const legacyMatchdayMvps = league.matchdayMvps && typeof league.matchdayMvps === 'object' ? league.matchdayMvps : {};
            const qualificationSource = league.qualificationSlots && typeof league.qualificationSlots === 'object'
                ? league.qualificationSlots
                : {};
            const normalizeQualificationSlot = (value, fallback) => {
                const parsed = parseInt(value, 10);
                return Number.isFinite(parsed) && parsed >= 0 ? parsed : fallback;
            };
            const legacyQualificationSlots = {
                champions: normalizeQualificationSlot(qualificationSource.champions, 4),
                europa: normalizeQualificationSlot(qualificationSource.europa, 2),
                relegation: normalizeQualificationSlot(qualificationSource.relegation, 1)
            };

            normalizeDomesticLeagues(league, legacyMatches, legacyMatchdayMvps, legacyQualificationSlots);
            league.disciplinaryCards = Array.isArray(league.disciplinaryCards)
                ? league.disciplinaryCards.filter(card => card && typeof card === 'object').map(card => ({
                    id: card.id || makeId('card'),
                    competitionId: card.competitionId || '',
                    competitionName: card.competitionName || '',
                    teamId: card.teamId || '',
                    teamName: card.teamName || '',
                    playerId: card.playerId || '',
                    playerName: card.playerName || '',
                    type: card.type === 'red' ? 'red' : 'yellow',
                    matchday: card.matchday || '',
                    createdAt: card.createdAt || new Date().toISOString()
                }))
                : [];

            league.transfers = Array.isArray(league.transfers) ? league.transfers.map((transfer, index) => ({
                id: transfer.id || makeId('transfer'),
                playerId: transfer.playerId || '',
                playerName: transfer.playerName || `Jugador ${index + 1}`,
                playerImg: transfer.playerImg || '',
                fromTeamId: transfer.fromTeamId || '',
                toTeamId: transfer.toTeamId || '',
                fee: transfer.fee ?? transfer.amount ?? '',
                financeAmount: Number.isFinite(Number(transfer.financeAmount)) ? Number(transfer.financeAmount) : undefined,
                announcedAt: transfer.announcedAt || transfer.createdAt || new Date().toISOString(),
                createdAt: transfer.createdAt || new Date().toISOString()
            })) : [];

            migrateLeagueFreeAgentRoster(league);
            backfillTransferPlayerImages(league);
            backfillLeagueRosterPlayerImages(league);

            if (!Array.isArray(league.bracketEditions) || league.bracketEditions.length === 0) {
                const migratedEdition = createBracketEdition('Champions League', league.bracket || initDefaultBracket());
                league.bracketEditions = [migratedEdition];
                league.activeBracketId = migratedEdition.id;
            }

            league.bracketEditions = league.bracketEditions.map((edition, index) => {
                const normalizedData = normalizeBracketData(edition.data || initDefaultBracket());
                const dataFormat = getBracketFormat(normalizedData);
                const editionFormat = normalizeBracketFormat(edition.format, dataFormat);
                const editionInitialTies = editionFormat === PRELIMINARY_BRACKET_FORMAT
                    ? 4
                    : normalizeEditionInitialTies(edition.initialTies, getBracketInitialTies(normalizedData));

                // Las ediciones antiguas siguen funcionando; las nuevas guardan
                // además el formato para que una preliminar no afecte a otras copas.
                normalizedData.format = editionFormat;
                normalizedData.initialTies = editionInitialTies;

                return {
                    id: edition.id || makeId('elim'),
                    name: edition.name || `Eliminatoria ${index + 1}`,
                    createdAt: edition.createdAt || new Date().toISOString(),
                    background: edition.background || '',
                    format: editionFormat,
                    initialTies: editionInitialTies,
                    data: normalizedData
                };
            });

            let activeEdition = league.bracketEditions.find(e => e.id === league.activeBracketId);
            if (!activeEdition) {
                activeEdition = league.bracketEditions[0];
                league.activeBracketId = activeEdition.id;
            }
            league.bracket = activeEdition.data;

            // Esta normalización ocurre al cargar datos reales (Supabase/importación).
            // Por tanto, estas versiones pasan a ser las últimas confirmadas.
            rememberCommittedBracketSnapshotsForLeague(league, true);

            normalizedLeagueRuntimeCache.add(league);
            return league;
        }

        function normalizePlayerAwards(rawAwards) {
            const source = rawAwards && typeof rawAwards === 'object' && !Array.isArray(rawAwards) ? rawAwards : {};
            const normalized = {};
            Object.entries(source).forEach(([playerId, awards]) => {
                if (!Array.isArray(awards)) return;
                normalized[playerId] = awards.map((award, awardIndex) => ({
                    id: award?.id || makeId('award'),
                    title: award?.title || `Premio ${awardIndex + 1}`,
                    times: Math.max(1, parseInt(award?.times, 10) || 1),
                    trophyImg: award?.trophyImg || award?.image || '',
                    createdAt: award?.createdAt || new Date().toISOString(),
                    sourceType: award?.sourceType || '',
                    sourceTeamTrophyId: award?.sourceTeamTrophyId || '',
                    sourceTeamId: award?.sourceTeamId || '',
                    sourceLeagueId: award?.sourceLeagueId || '',
                    sourceAutomatic: award?.sourceAutomatic === true,
                    entries: Array.isArray(award?.entries) ? award.entries.map((entry, entryIndex) => ({
                        id: entry?.id || makeId('awardrow'),
                        season: entry?.season || entry?.year || '',
                        detail: entry?.detail || entry?.club || '',
                        iconImg: entry?.iconImg || entry?.image || ''
                    })) : []
                }));
            });
            return normalized;
        }

        function normalizePlayerProfiles(rawProfiles) {
            const source = rawProfiles && typeof rawProfiles === 'object' && !Array.isArray(rawProfiles) ? rawProfiles : {};
            const normalized = {};
            Object.entries(source).forEach(([playerId, profile]) => {
                if (!profile || typeof profile !== 'object' || Array.isArray(profile)) return;
                normalized[playerId] = {
                    marketValue: String(profile.marketValue ?? profile.value ?? ''),
                    updatedAt: profile.updatedAt || ''
                };
            });
            return normalized;
        }

        function normalizeTeamTrophies(rawTrophies) {
            const source = rawTrophies && typeof rawTrophies === 'object' && !Array.isArray(rawTrophies) ? rawTrophies : {};
            const normalized = {};
            Object.entries(source).forEach(([clubKey, trophies]) => {
                if (!Array.isArray(trophies)) return;
                normalized[clubKey] = trophies.map((trophy, index) => {
                    const legacySeason = trophy?.season || trophy?.year || '';
                    const legacyDetail = trophy?.detail || trophy?.note || '';
                    const entries = Array.isArray(trophy?.entries) && trophy.entries.length
                        ? trophy.entries.map(entry => ({
                            id: entry?.id || makeId('teamtrophyrow'),
                            season: entry?.season || entry?.year || '',
                            detail: entry?.detail || entry?.club || '',
                            iconImg: entry?.iconImg || entry?.image || '',
                            winnerPlayerIds: Array.isArray(entry?.winnerPlayerIds)
                                ? [...new Set(entry.winnerPlayerIds.filter(Boolean))]
                                : []
                        }))
                        : ((legacySeason || legacyDetail) ? [{
                            id: makeId('teamtrophyrow'),
                            season: legacySeason,
                            detail: legacyDetail,
                            iconImg: '',
                            winnerPlayerIds: Array.isArray(trophy?.awardedPlayerIds)
                                ? [...new Set(trophy.awardedPlayerIds.filter(Boolean))]
                                : []
                        }] : []);

                    return {
                        id: trophy?.id || makeId('teamtrophy'),
                        title: trophy?.title || trophy?.name || `Trofeo ${index + 1}`,
                        times: Math.max(1, parseInt(trophy?.times, 10) || Math.max(1, entries.length || 1)),
                        season: legacySeason || entries[0]?.season || '',
                        detail: legacyDetail || entries[0]?.detail || '',
                        trophyImg: trophy?.trophyImg || trophy?.image || '',
                        createdAt: trophy?.createdAt || new Date().toISOString(),
                        entries,
                        sourceTrophyIds: Array.isArray(trophy?.sourceTrophyIds)
                            ? [...new Set(trophy.sourceTrophyIds.filter(Boolean))]
                            : [],
                        awardedPlayerIds: Array.isArray(trophy?.awardedPlayerIds)
                            ? [...new Set(trophy.awardedPlayerIds.filter(Boolean))]
                            : []
                    };
                });
            });
            return normalized;
        }


        function normalizeFinances(raw) {
            const source = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
            const balances = source.balances && typeof source.balances === 'object' && !Array.isArray(source.balances)
                ? source.balances
                : {};
            const transactions = Array.isArray(source.transactions) ? source.transactions : [];
            const prizes = source.prizes && typeof source.prizes === 'object' && !Array.isArray(source.prizes)
                ? source.prizes
                : {};

            const normalizedBalances = {};
            Object.entries(balances).forEach(([teamId, value]) => {
                const amount = Number(value);
                normalizedBalances[teamId] = Number.isFinite(amount) ? amount : 0;
            });

            return {
                balances: normalizedBalances,
                transactions: transactions
                    .filter(item => item && item.id && item.teamId)
                    .map(item => ({
                        ...item,
                        amount: Number.isFinite(Number(item.amount)) ? Number(item.amount) : 0,
                        createdAt: item.createdAt || new Date().toISOString()
                    })),
                prizes
            };
        }

        function replacePlayerIdValuesDeep(value, duplicateIds, canonicalId) {
            if (Array.isArray(value)) {
                value.forEach((item, index) => {
                    if (typeof item === 'string' && duplicateIds.has(item)) {
                        value[index] = canonicalId;
                    } else if (item && typeof item === 'object') {
                        replacePlayerIdValuesDeep(item, duplicateIds, canonicalId);
                    }
                });
                return;
            }
            if (!value || typeof value !== 'object') return;
            Object.keys(value).forEach(key => {
                const item = value[key];
                if (typeof item === 'string' && duplicateIds.has(item)) value[key] = canonicalId;
                else if (item && typeof item === 'object') replacePlayerIdValuesDeep(item, duplicateIds, canonicalId);
            });
        }

        function countPlayerIdReferences(value, playerId) {
            let count = 0;
            const walk = item => {
                if (Array.isArray(item)) return item.forEach(walk);
                if (!item || typeof item !== 'object') {
                    if (item === playerId) count++;
                    return;
                }
                Object.values(item).forEach(walk);
            };
            walk(value);
            return count;
        }

        function mergePlayerAwardArrays(arrays) {
            const groups = new Map();
            arrays.flat().filter(Boolean).forEach(award => {
                const key = award.sourceTeamTrophyId
                    ? `team:${award.sourceTeamTrophyId}`
                    : `title:${normalizeFreeAgentName(award.title || '')}`;

                if (!groups.has(key)) {
                    groups.set(key, { ...award, entries: Array.isArray(award.entries) ? [...award.entries] : [] });
                    return;
                }

                const target = groups.get(key);
                if (!target.trophyImg && award.trophyImg) target.trophyImg = award.trophyImg;

                const entries = new Map();
                [...(target.entries || []), ...(award.entries || [])].forEach(entry => {
                    const entryKey = [
                        normalizeFreeAgentName(entry?.season || ''),
                        normalizeFreeAgentName(entry?.detail || ''),
                        String(entry?.iconImg || '').trim()
                    ].join('|');
                    if (!entries.has(entryKey)) entries.set(entryKey, { ...entry });
                });

                target.entries = [...entries.values()];
                target.times = Math.max(
                    1,
                    parseInt(target.times, 10) || 1,
                    parseInt(award.times, 10) || 1,
                    target.entries.length
                );
                target.sourceAutomatic = target.sourceAutomatic === true || award.sourceAutomatic === true;
                if (!target.sourceType && award.sourceType) target.sourceType = award.sourceType;
                if (!target.sourceTeamTrophyId && award.sourceTeamTrophyId) target.sourceTeamTrophyId = award.sourceTeamTrophyId;
                if (!target.sourceTeamId && award.sourceTeamId) target.sourceTeamId = award.sourceTeamId;
                if (!target.sourceLeagueId && award.sourceLeagueId) target.sourceLeagueId = award.sourceLeagueId;
            });
            return [...groups.values()];
        }

        function collectNamedPlayerIds(root, normalizedName) {
            const ids = new Set();
            (root?.leagues || []).forEach(league => {
                (league.teams || []).forEach(team => {
                    (team.players || []).forEach(player => {
                        if (player?.id && normalizeFreeAgentName(player.name) === normalizedName) ids.add(player.id);
                    });
                });
                ensureLeagueFreeAgents(league).forEach(player => {
                    if (player?.id && normalizeFreeAgentName(player.name) === normalizedName) ids.add(player.id);
                });
                (league.transfers || []).forEach(transfer => {
                    if (transfer?.playerId && normalizeFreeAgentName(transfer.playerName) === normalizedName) ids.add(transfer.playerId);
                });
            });
            return [...ids];
        }

        function getLatestTransferForIds(root, ids, normalizedName) {
            const idSet = new Set(ids);
            const list = [];
            (root?.leagues || []).forEach(league => {
                (league.transfers || []).forEach(transfer => {
                    if (
                        (transfer?.playerId && idSet.has(transfer.playerId)) ||
                        normalizeFreeAgentName(transfer?.playerName || '') === normalizedName
                    ) {
                        list.push({ league, transfer });
                    }
                });
            });
            return list.sort((a, b) =>
                (new Date(b.transfer.announcedAt || b.transfer.createdAt || 0).getTime() || 0) -
                (new Date(a.transfer.announcedAt || a.transfer.createdAt || 0).getTime() || 0)
            )[0] || null;
        }

        function mergeDuplicateNamedPlayer(root, displayName) {
            const normalizedName = normalizeFreeAgentName(displayName);
            const ids = collectNamedPlayerIds(root, normalizedName);
            if (ids.length < 2) return null;

            const latestGlobal = getLatestTransferForIds(root, ids, normalizedName);
            const canonicalId = (
                latestGlobal?.transfer?.playerId && ids.includes(latestGlobal.transfer.playerId)
            ) ? latestGlobal.transfer.playerId : [...ids].sort((a, b) => {
                const score = id =>
                    countPlayerIdReferences(root.leagues || [], id) +
                    ((root.playerAwards?.[id]?.length || 0) * 5) +
                    (String(root.playerProfiles?.[id]?.marketValue || '').trim() ? 3 : 0);
                return score(b) - score(a);
            })[0];

            const duplicateIds = new Set(ids.filter(id => id !== canonicalId));
            const allIds = new Set(ids);

            const contexts = (root.leagues || []).map(league => {
                const occurrences = [];
                (league.teams || []).forEach(team => {
                    (team.players || []).forEach(player => {
                        if (player?.id && allIds.has(player.id)) {
                            occurrences.push({ teamId: team.id, originalId: player.id, player: { ...player } });
                        }
                    });
                });
                ensureLeagueFreeAgents(league).forEach(player => {
                    if (player?.id && allIds.has(player.id)) {
                        occurrences.push({ teamId: FREE_AGENT_TEAM_ID, originalId: player.id, player: { ...player } });
                    }
                });
                const latestTransfer = (league.transfers || [])
                    .filter(transfer =>
                        (transfer?.playerId && allIds.has(transfer.playerId)) ||
                        normalizeFreeAgentName(transfer?.playerName || '') === normalizedName
                    )
                    .sort((a, b) =>
                        (new Date(b.announcedAt || b.createdAt || 0).getTime() || 0) -
                        (new Date(a.announcedAt || a.createdAt || 0).getTime() || 0)
                    )[0] || null;
                return { league, occurrences, latestTransfer };
            });

            replacePlayerIdValuesDeep(root.leagues, duplicateIds, canonicalId);
            replacePlayerIdValuesDeep(root.teamTrophies, duplicateIds, canonicalId);

            root.playerAwards = root.playerAwards || {};
            const mergedAwards = mergePlayerAwardArrays(ids.map(id => root.playerAwards[id] || []));
            ids.forEach(id => { if (id !== canonicalId) delete root.playerAwards[id]; });
            if (mergedAwards.length) root.playerAwards[canonicalId] = mergedAwards;

            root.playerProfiles = root.playerProfiles || {};
            const profiles = ids.map(id => root.playerProfiles[id]).filter(Boolean);
            const mergedProfile = [...profiles].sort((a, b) => {
                const ah = String(a?.marketValue || '').trim() ? 1 : 0;
                const bh = String(b?.marketValue || '').trim() ? 1 : 0;
                if (bh !== ah) return bh - ah;
                return (new Date(b?.updatedAt || 0).getTime() || 0) - (new Date(a?.updatedAt || 0).getTime() || 0);
            })[0];
            ids.forEach(id => { if (id !== canonicalId) delete root.playerProfiles[id]; });
            if (mergedProfile) root.playerProfiles[canonicalId] = { ...mergedProfile };

            contexts.forEach(({ league, occurrences, latestTransfer }) => {
                if (!occurrences.length && !latestTransfer) return;

                const preferred = occurrences.find(item => item.originalId === canonicalId) ||
                    occurrences.find(item => item.player?.img) ||
                    occurrences[0];

                const mergedPlayer = {
                    id: canonicalId,
                    name: preferred?.player?.name || displayName,
                    num: preferred?.player?.num || '',
                    img: preferred?.player?.img || ''
                };

                occurrences.forEach(item => {
                    if (!mergedPlayer.img && item.player?.img) mergedPlayer.img = item.player.img;
                    if (!mergedPlayer.num && item.player?.num) mergedPlayer.num = item.player.num;
                });

                (league.transfers || []).forEach(transfer => {
                    if (transfer.playerId === canonicalId) {
                        transfer.playerName = mergedPlayer.name;
                        if (!transfer.playerImg && mergedPlayer.img) transfer.playerImg = mergedPlayer.img;
                    }
                });

                (league.teams || []).forEach(team => {
                    team.players = (team.players || []).filter(player => player?.id !== canonicalId);
                });
                league.freeAgents = ensureLeagueFreeAgents(league).filter(player => player?.id !== canonicalId);

                let targetTeamId = latestTransfer?.toTeamId || '';
                if (
                    targetTeamId !== FREE_AGENT_TEAM_ID &&
                    !(league.teams || []).some(team => team.id === targetTeamId)
                ) targetTeamId = '';

                if (!targetTeamId) {
                    targetTeamId = (
                        occurrences.find(item => item.originalId === canonicalId) ||
                        occurrences[0]
                    )?.teamId || '';
                }

                if (targetTeamId === FREE_AGENT_TEAM_ID) {
                    league.freeAgents.push(mergedPlayer);
                } else {
                    const targetTeam = (league.teams || []).find(team => team.id === targetTeamId);
                    if (targetTeam) targetTeam.players.push(mergedPlayer);
                }
            });

            return { canonicalId, removedIds: [...duplicateIds] };
        }

        function applyKnownPlayerMergeMigrations(root) {
            if (!root || !Array.isArray(root.leagues)) return root;
            if (!root.playerMergeMigrations || typeof root.playerMergeMigrations !== 'object') {
                root.playerMergeMigrations = {};
            }

            const migrationId = 'merge-thuram-duplicate-v1';
            if (!root.playerMergeMigrations[migrationId]) {
                const merged = mergeDuplicateNamedPlayer(root, 'Thuram');
                if (merged) {
                    root.playerMergeMigrations[migrationId] = {
                        appliedAt: new Date().toISOString(),
                        canonicalId: merged.canonicalId,
                        removedIds: merged.removedIds
                    };
                }
            }
            return root;
        }

        function normalizeRootState(raw) {
            resetCommittedBracketSnapshots();

            if (raw && raw.version === DATA_VERSION && Array.isArray(raw.leagues)) {
                raw.leagues = raw.leagues.map(normalizeLeagueState);
                raw.playerAwards = normalizePlayerAwards(raw.playerAwards);
                raw.playerProfiles = normalizePlayerProfiles(raw.playerProfiles);
                raw.teamTrophies = normalizeTeamTrophies(raw.teamTrophies);
                raw.finances = normalizeFinances(raw.finances);
                if (raw.leagues.length === 0) raw.leagues.push(generateDefaultData());
                if (!raw.leagues.some(l => l.id === raw.activeLeagueId)) raw.activeLeagueId = raw.leagues[0].id;
                applyKnownPlayerMergeMigrations(raw);
                return raw;
            }

            // Migración automática del formato anterior: conserva toda la liga existente como primera temporada.
            const legacy = raw && Array.isArray(raw.teams) ? raw : null;
            const league = legacy ? normalizeLeagueState({
                id: makeId('liga'),
                name: getCurrentSeasonLabel(),
                createdAt: new Date().toISOString(),
                teams: legacy.teams || [],
                matches: legacy.matches || [],
                matchdayMvps: legacy.matchdayMvps || {},
                transfers: legacy.transfers || [],
                bracket: legacy.bracket || initDefaultBracket()
            }) : generateDefaultData();

            const migratedRoot = {
                version: DATA_VERSION,
                activeLeagueId: league.id,
                leagues: [league],
                playerAwards: normalizePlayerAwards(raw?.playerAwards),
                playerProfiles: normalizePlayerProfiles(raw?.playerProfiles),
                teamTrophies: normalizeTeamTrophies(raw?.teamTrophies),
                finances: normalizeFinances(raw?.finances)
            };
            applyKnownPlayerMergeMigrations(migratedRoot);
            return migratedRoot;
        }

        function selectLatestLeagueAsDefault(state) {
            if (!state || !Array.isArray(state.leagues) || state.leagues.length === 0) return null;

            const latest = [...state.leagues].sort((a, b) => {
                const byCreatedAt = (new Date(b.createdAt || 0).getTime() || 0)
                    - (new Date(a.createdAt || 0).getTime() || 0);
                return byCreatedAt || String(b.name || '').localeCompare(String(a.name || ''), 'es', { numeric: true });
            })[0];

            state.activeLeagueId = latest.id;
            latest.activeDomesticLeagueId = 'liga1';
            return latest;
        }

        const VIEWER_ELIMINATION_SELECTION_KEY = 'ligaPyaViewerEliminationSelectionV1';

        function getViewerEliminationSelections() {
            try {
                const parsed = JSON.parse(localStorage.getItem(VIEWER_ELIMINATION_SELECTION_KEY) || '{}');
                return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
            } catch (_) {
                return {};
            }
        }

        function rememberViewerEliminationSelection(leagueId, editionId) {
            if (!leagueId || !editionId) return;
            const selections = getViewerEliminationSelections();
            selections[leagueId] = editionId;
            try {
                localStorage.setItem(VIEWER_ELIMINATION_SELECTION_KEY, JSON.stringify(selections));
            } catch (_) {}
        }

        function getViewerEliminationSelection(league) {
            if (!league || !Array.isArray(league.bracketEditions) || league.bracketEditions.length === 0) {
                return null;
            }

            const selections = getViewerEliminationSelections();
            const storedId = selections[league.id];
            if (storedId && league.bracketEditions.some(edition => edition.id === storedId)) {
                return storedId;
            }

            if (league.activeBracketId && league.bracketEditions.some(edition => edition.id === league.activeBracketId)) {
                return league.activeBracketId;
            }

            return league.bracketEditions[0]?.id || null;
        }

        function applyViewerEliminationSelection(league, preferredEditionId = null) {
            if (!league || !Array.isArray(league.bracketEditions) || league.bracketEditions.length === 0) return;

            const editionId = preferredEditionId && league.bracketEditions.some(e => e.id === preferredEditionId)
                ? preferredEditionId
                : getViewerEliminationSelection(league);

            const edition = league.bracketEditions.find(e => e.id === editionId) || league.bracketEditions[0];
            if (!edition) return;

            league.activeBracketId = edition.id;
            league.bracket = normalizeBracketData(edition.data || initDefaultBracket(edition.format || edition.initialTies || 4));
            rememberViewerEliminationSelection(league.id, edition.id);
        }

        function activateLeague(leagueId, resetNavigation = true) {
            if (!rootState) return;
            const league = rootState.leagues.find(l => l.id === leagueId) || rootState.leagues[0];
            if (!league) return;

            rootState.activeLeagueId = league.id;

            // normalizeRootState ya normaliza todas las temporadas cuando los datos
            // llegan de Supabase. Al volver a una temporada no repetimos todo ese trabajo.
            appState = normalizedLeagueRuntimeCache.has(league)
                ? league
                : normalizeLeagueState(league);

            // Solo necesitamos re-enlazar la división doméstica activa.
            bindDomesticCompetition(appState, appState.activeDomesticLeagueId || 'liga1');

            if (resetNavigation) {
                currentMatchday = 1;
                isEditingFixture = false;
            }
        }

        const committedBracketSnapshots = new Map();
        const dirtyBracketEditions = new Set();

        function getBracketSnapshotKey(leagueId, editionId) {
            return `${leagueId || ''}::${editionId || ''}`;
        }

        function resetCommittedBracketSnapshots() {
            committedBracketSnapshots.clear();
            dirtyBracketEditions.clear();
        }

        function buildBracketCommittedSnapshot(edition, bracketData = null) {
            if (!edition) return null;

            const data = deepClone(
                bracketData ||
                edition.data ||
                initDefaultBracket(edition.format || edition.initialTies || 4)
            );
            const format = normalizeBracketFormat(
                edition.format,
                getBracketFormat(data)
            );
            const initialTies = format === PRELIMINARY_BRACKET_FORMAT
                ? 4
                : normalizeEditionInitialTies(
                    edition.initialTies,
                    getBracketInitialTies(data)
                );

            data.format = format;
            data.initialTies = initialTies;

            return {
                format,
                initialTies,
                data
            };
        }

        function rememberCommittedBracketEdition(league, edition, force = false) {
            if (!league || !edition?.id) return null;

            const key = getBracketSnapshotKey(league.id, edition.id);
            if (!force && committedBracketSnapshots.has(key)) {
                return committedBracketSnapshots.get(key);
            }

            const snapshot = buildBracketCommittedSnapshot(edition);
            committedBracketSnapshots.set(key, snapshot);
            return snapshot;
        }

        function rememberCommittedBracketSnapshotsForLeague(league, force = false) {
            if (!league || !Array.isArray(league.bracketEditions)) return;
            league.bracketEditions.forEach(edition => {
                rememberCommittedBracketEdition(league, edition, force);
            });
        }

        function getCommittedBracketSnapshot(league, edition) {
            if (!league || !edition?.id) return null;
            const key = getBracketSnapshotKey(league.id, edition.id);
            return committedBracketSnapshots.get(key) ||
                rememberCommittedBracketEdition(league, edition, false);
        }

        function getCommittedBracketData(league, edition) {
            return getCommittedBracketSnapshot(league, edition)?.data || edition?.data || null;
        }

        function setCommittedBracketSnapshot(league, edition, snapshot) {
            if (!league || !edition?.id) return;
            const key = getBracketSnapshotKey(league.id, edition.id);
            if (snapshot) {
                committedBracketSnapshots.set(key, deepClone(snapshot));
            } else {
                committedBracketSnapshots.delete(key);
            }
        }

        function commitActiveBracketSnapshot() {
            if (!appState || !Array.isArray(appState.bracketEditions)) return null;
            const edition = appState.bracketEditions.find(e => e.id === appState.activeBracketId);
            if (!edition) return null;

            syncActiveBracketEdition();

            const key = getBracketSnapshotKey(appState.id, edition.id);
            const previous = committedBracketSnapshots.has(key)
                ? deepClone(committedBracketSnapshots.get(key))
                : null;

            const snapshot = buildBracketCommittedSnapshot(edition, appState.bracket);
            committedBracketSnapshots.set(key, snapshot);

            return { key, previous, editionId: edition.id };
        }

        function restoreCommittedBracketSnapshot(commitInfo) {
            if (!commitInfo?.key) return;
            if (commitInfo.previous) {
                committedBracketSnapshots.set(commitInfo.key, deepClone(commitInfo.previous));
            } else {
                committedBracketSnapshots.delete(commitInfo.key);
            }
        }

        function markActiveBracketDirty() {
            if (!appState?.id || !appState?.activeBracketId) return;
            dirtyBracketEditions.add(
                getBracketSnapshotKey(appState.id, appState.activeBracketId)
            );
            updateBracketSaveButtonState();
        }

        function markActiveBracketClean() {
            if (!appState?.id || !appState?.activeBracketId) return;
            dirtyBracketEditions.delete(
                getBracketSnapshotKey(appState.id, appState.activeBracketId)
            );
            updateBracketSaveButtonState();
        }

        function isActiveBracketDirty() {
            if (!appState?.id || !appState?.activeBracketId) return false;
            return dirtyBracketEditions.has(
                getBracketSnapshotKey(appState.id, appState.activeBracketId)
            );
        }

        function forgetBracketEditionState(leagueId, editionId) {
            const key = getBracketSnapshotKey(leagueId, editionId);
            committedBracketSnapshots.delete(key);
            dirtyBracketEditions.delete(key);
        }

        function updateBracketSaveButtonState() {
            const button = document.getElementById('btnGuardarEliminatoria');
            if (!button) return;

            const label = button.querySelector('[data-bracket-save-label]');
            const dirty = isActiveBracketDirty();

            if (label) {
                label.textContent = dirty ? 'Guardar cambios' : 'Guardar';
            }

            button.classList.toggle('ring-4', dirty);
            button.classList.toggle('ring-emerald-200', dirty);
            button.classList.toggle('animate-pulse', false);
            button.title = dirty
                ? 'Hay cambios pendientes. Pulsa Guardar para enviarlos a Supabase.'
                : 'No hay cambios pendientes en esta eliminatoria.';
        }

        function syncActiveBracketEdition() {
            if (!appState || !Array.isArray(appState.bracketEditions)) return;
            const edition = appState.bracketEditions.find(e => e.id === appState.activeBracketId);
            if (!edition) return;

            const bracket = appState.bracket || initDefaultBracket();
            const format = getBracketFormat(bracket);
            const initialTies = format === PRELIMINARY_BRACKET_FORMAT ? 4 : getBracketInitialTies(bracket);

            edition.format = format;
            edition.initialTies = initialTies;
            bracket.format = format;
            bracket.initialTies = initialTies;
            edition.data = bracket;
        }

        function getPersistableState() {
            syncActiveDomesticCompetition();
            if (rootState) rootState.activeLeagueId = appState.id;
            if (!rootState) return rootState;

            // No devolvemos rootState directamente: puede contener marcadores
            // todavía no confirmados por el botón Guardar.
            const persistable = deepClone(rootState);

            (persistable.leagues || []).forEach(persistedLeague => {
                const sourceLeague = (rootState.leagues || []).find(
                    league => league.id === persistedLeague.id
                );
                if (!sourceLeague) return;

                (persistedLeague.bracketEditions || []).forEach(persistedEdition => {
                    const sourceEdition = (sourceLeague.bracketEditions || []).find(
                        edition => edition.id === persistedEdition.id
                    );
                    if (!sourceEdition) return;

                    const committed = getCommittedBracketSnapshot(sourceLeague, sourceEdition);
                    if (!committed) return;

                    persistedEdition.format = committed.format;
                    persistedEdition.initialTies = committed.initialTies;
                    persistedEdition.data = deepClone(committed.data);
                });

                // La propiedad legacy "bracket" también debe apuntar a la versión
                // confirmada y no al borrador que el admin está editando.
                const activePersistedEdition = (persistedLeague.bracketEditions || []).find(
                    edition => edition.id === persistedLeague.activeBracketId
                ) || (persistedLeague.bracketEditions || [])[0];

                if (activePersistedEdition) {
                    persistedLeague.bracket = deepClone(activePersistedEdition.data);
                }
            });

            return persistable;
        }

        function getPreviousLeagueForRosterRefresh(targetLeague = appState) {
            if (!rootState || !targetLeague || !Array.isArray(rootState.leagues)) return null;

            const ordered = rootState.leagues
                .map((league, index) => ({
                    league,
                    index,
                    time: new Date(league.createdAt || 0).getTime() || 0
                }))
                .sort((a, b) => (a.time - b.time) || (a.index - b.index));

            const targetIndex = ordered.findIndex(item => item.league.id === targetLeague.id);
            if (targetIndex <= 0) return null;

            return ordered[targetIndex - 1]?.league || null;
        }

        function updateRosterRefreshButton() {
            const button = document.getElementById('refresh-rosters-previous-btn');
            if (!button) return;

            const sourceLeague = getPreviousLeagueForRosterRefresh(appState);
            const label = button.querySelector('[data-refresh-rosters-label]');

            if (!sourceLeague) {
                button.disabled = true;
                button.classList.add('opacity-50', 'cursor-not-allowed');
                button.title = 'Esta es la primera temporada guardada; no existe una temporada anterior.';
                if (label) label.textContent = 'Sin temporada anterior';
                return;
            }

            button.disabled = false;
            button.classList.remove('opacity-50', 'cursor-not-allowed');
            button.title = `Copiar plantillas de ${sourceLeague.name} a ${appState?.name || 'esta temporada'} sin tocar partidos ni eliminatorias`;
            if (label) label.textContent = `Actualizar desde ${sourceLeague.name}`;
        }

        function getLeaguePlayerLocationMap(league) {
            const locations = new Map();
            if (!league) return locations;

            (league.teams || []).forEach(team => {
                (team.players || []).forEach(player => {
                    if (!player?.id) return;
                    locations.set(player.id, {
                        type: 'team',
                        teamId: team.id,
                        clubKey: team.clubKey || team.id,
                        teamName: team.name || 'Equipo',
                        player
                    });
                });
            });

            ensureLeagueFreeAgents(league).forEach(player => {
                if (!player?.id) return;
                locations.set(player.id, {
                    type: 'free',
                    teamId: FREE_AGENT_TEAM_ID,
                    clubKey: FREE_AGENT_TEAM_ID,
                    teamName: 'AGENTE LIBRE',
                    player
                });
            });

            return locations;
        }

        function findTargetTeamForRosterRefresh(targetLeague, sourceTeam) {
            if (!targetLeague || !sourceTeam) return null;

            const sourceClubKey = sourceTeam.clubKey || sourceTeam.id || '';
            if (sourceClubKey) {
                const byClubKey = (targetLeague.teams || []).find(team =>
                    (team.clubKey || team.id) === sourceClubKey
                );
                if (byClubKey) return byClubKey;
            }

            const normalizedName = normalizeFreeAgentName(sourceTeam.name || '');
            if (!normalizedName) return null;

            return (targetLeague.teams || []).find(team =>
                normalizeFreeAgentName(team.name || '') === normalizedName
            ) || null;
        }

        function summarizeRosterRefreshChanges(beforeLocations, afterLocations) {
            let moved = 0;
            let added = 0;
            let removed = 0;
            let unchanged = 0;

            const allIds = new Set([
                ...beforeLocations.keys(),
                ...afterLocations.keys()
            ]);

            allIds.forEach(playerId => {
                const before = beforeLocations.get(playerId);
                const after = afterLocations.get(playerId);

                if (!before && after) {
                    added++;
                    return;
                }
                if (before && !after) {
                    removed++;
                    return;
                }
                if (!before || !after) return;

                if (before.clubKey !== after.clubKey) moved++;
                else unchanged++;
            });

            return { moved, added, removed, unchanged };
        }

        window.refreshRostersFromPreviousSeason = async function() {
            if (!adminActionAllowed()) return;
            if (!rootState || !appState) return;

            // Capturar cualquier cambio de nombre/escudo que el admin tenga
            // pendiente en la pestaña Equipos, sin tocar las competiciones.
            if (document.getElementById('tab-equipos')?.classList.contains('active')) {
                captureTeamEditsFromDom();
            }

            const targetLeague = appState;
            const sourceLeague = getPreviousLeagueForRosterRefresh(targetLeague);

            if (!sourceLeague) {
                showToast('No existe una temporada anterior para actualizar.');
                updateRosterRefreshButton();
                return;
            }

            const sourceTeams = sourceLeague.teams || [];
            const targetTeams = targetLeague.teams || [];

            const matchingPairs = [];
            const unmatchedSource = [];

            sourceTeams.forEach(sourceTeam => {
                const targetTeam = findTargetTeamForRosterRefresh(targetLeague, sourceTeam);
                if (targetTeam) matchingPairs.push({ sourceTeam, targetTeam });
                else unmatchedSource.push(sourceTeam);
            });

            if (!matchingPairs.length) {
                showToast(`No encontré clubes coincidentes entre ${sourceLeague.name} y ${targetLeague.name}.`);
                return;
            }

            const beforeLocations = getLeaguePlayerLocationMap(targetLeague);
            const sourceLocations = getLeaguePlayerLocationMap(sourceLeague);
            const sourcePlayerIds = new Set(sourceLocations.keys());

            // Conservar jugadores que solo existen en la temporada destino.
            // Esto evita borrar fichajes/altas propios de 2026-II que no tienen
            // equivalente en 2026-I.
            const targetOnlyPlayersByTeam = new Map();
            targetTeams.forEach(team => {
                const targetOnly = (team.players || []).filter(player =>
                    player?.id && !sourcePlayerIds.has(player.id)
                );
                targetOnlyPlayersByTeam.set(team.id, deepClone(targetOnly));
            });

            const targetOnlyFreeAgents = ensureLeagueFreeAgents(targetLeague)
                .filter(player => player?.id && !sourcePlayerIds.has(player.id));
            const preservedTargetOnlyFreeAgents = deepClone(targetOnlyFreeAgents);

            const confirmationLines = [
                `¿Actualizar las plantillas de "${targetLeague.name}" usando "${sourceLeague.name}"?`,
                '',
                `• Clubes que se actualizarán: ${matchingPairs.length}`,
                `• Jugadores detectados en ${sourceLeague.name}: ${sourcePlayerIds.size}`,
                `• Los jugadores exclusivos de ${targetLeague.name} se conservarán.`,
                `• Los traspasos ya hechos en ${targetLeague.name} se volverán a aplicar.`,
                '',
                'NO se modificarán:',
                '• Liga 1 / Liga 2',
                '• calendarios ni resultados',
                '• eliminatorias',
                '• estadísticas ya registradas',
                '• trofeos, música, fondos ni finanzas',
                '',
                '¿Continuar?'
            ];

            if (unmatchedSource.length) {
                confirmationLines.splice(
                    3,
                    0,
                    `• Clubes de la temporada anterior sin equivalente actual: ${unmatchedSource.map(team => team.name).join(', ')}`
                );
            }

            if (!confirm(confirmationLines.join('\n'))) return;

            // 1. Copiar roster de cada club coincidente.
            matchingPairs.forEach(({ sourceTeam, targetTeam }) => {
                const copiedPlayers = deepClone(sourceTeam.players || []);
                const targetOnly = targetOnlyPlayersByTeam.get(targetTeam.id) || [];

                const byId = new Map();
                copiedPlayers.forEach(player => {
                    if (player?.id) byId.set(player.id, player);
                });
                targetOnly.forEach(player => {
                    if (player?.id && !byId.has(player.id)) byId.set(player.id, player);
                });

                targetTeam.players = [...byId.values()];
            });

            // 2. Agentes libres de la temporada anterior + exclusivos del destino.
            const freeAgentsById = new Map();
            ensureLeagueFreeAgents(sourceLeague).forEach(player => {
                if (player?.id) freeAgentsById.set(player.id, deepClone(player));
            });
            preservedTargetOnlyFreeAgents.forEach(player => {
                if (player?.id && !freeAgentsById.has(player.id)) {
                    freeAgentsById.set(player.id, player);
                }
            });
            targetLeague.freeAgents = [...freeAgentsById.values()];

            // 3. Eliminar duplicados globales de roster que pudieran quedar
            // por datos antiguos, manteniendo la ubicación copiada.
            const seenPlayerIds = new Set();
            (targetLeague.teams || []).forEach(team => {
                team.players = (team.players || []).filter(player => {
                    if (!player?.id) return false;
                    if (seenPlayerIds.has(player.id)) return false;
                    seenPlayerIds.add(player.id);
                    return true;
                });
            });
            targetLeague.freeAgents = ensureLeagueFreeAgents(targetLeague).filter(player => {
                if (!player?.id) return false;
                if (seenPlayerIds.has(player.id)) return false;
                seenPlayerIds.add(player.id);
                return true;
            });

            // 4. Reaplicar los movimientos propios de la temporada destino.
            // Esto hace que un fichaje realizado YA en 2026-II tenga prioridad
            // sobre la plantilla heredada de 2026-I.
            [...(targetLeague.transfers || [])]
                .sort((a, b) =>
                    (new Date(a.announcedAt || a.createdAt || 0).getTime() || 0) -
                    (new Date(b.announcedAt || b.createdAt || 0).getTime() || 0)
                )
                .forEach(transfer => {
                    applyTransferDestinationToRoster(targetLeague, transfer);
                });

            migrateLeagueFreeAgentRoster(targetLeague);
            backfillTransferPlayerImages(targetLeague);
            backfillLeagueRosterPlayerImages(targetLeague);

            const afterLocations = getLeaguePlayerLocationMap(targetLeague);
            const summary = summarizeRosterRefreshChanges(beforeLocations, afterLocations);

            // No tocamos domesticLeagues, matches, bracketEditions ni ningún
            // dato de competición. Guardar Supabase respetará además cualquier
            // borrador pendiente de Eliminatorias gracias a getPersistableState().
            const saved = await saveToSupabase();

            if (!saved) {
                showToast('Las plantillas se actualizaron localmente, pero Supabase no confirmó el guardado.');
                renderAll();
                return;
            }

            // Mantener el mismo equipo seleccionado en Página Equipo si sigue existiendo.
            if (
                selectedClubTeamId &&
                !(targetLeague.teams || []).some(team => team.id === selectedClubTeamId)
            ) {
                selectedClubTeamId = targetLeague.teams?.[0]?.id || null;
            }

            renderAll();
            if (document.getElementById('tab-equipos')?.classList.contains('active')) {
                renderTeamsConfig();
            }
            if (document.getElementById('tab-club')?.classList.contains('active')) {
                renderClubPage();
            }
            if (document.getElementById('tab-premios')?.classList.contains('active')) {
                renderAwards();
            }
            populateTransferEditorOptions();
            updateRosterRefreshButton();

            showToast(
                `Plantillas actualizadas desde ${sourceLeague.name}: ` +
                `${summary.moved} movidos · ${summary.added} añadidos · ` +
                `${summary.removed} retirados`
            );
        };

        function renderCompetitionSelectors() {
            const leagueSelect = document.getElementById('league-season-select');
            if (leagueSelect && rootState) {
                const ordered = [...rootState.leagues].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
                const signature = JSON.stringify(ordered.map(league => [league.id, league.name]));
                if (leagueSelect.dataset.optionsSignature !== signature) {
                    leagueSelect.innerHTML = ordered.map(league => `<option value="${league.id}">${league.name}</option>`).join('');
                    leagueSelect.dataset.optionsSignature = signature;
                }
                leagueSelect.value = appState.id;
            }

            if (rootState && appState) {
                const ordered = [...rootState.leagues].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
                const signature = JSON.stringify(ordered.map(league => [league.id, league.name]));
                ['results-season-select', 'elimination-season-select', 'stats-season-select'].forEach(id => {
                    const select = document.getElementById(id);
                    if (!select) return;
                    if (select.dataset.optionsSignature !== signature) {
                        select.innerHTML = ordered
                            .map(league => `<option value="${escapeTransferText(league.id)}">${escapeTransferText(league.name)}</option>`)
                            .join('');
                        select.dataset.optionsSignature = signature;
                    }
                    select.value = appState.id;
                });
            }

            const clubSeasonSelect = document.getElementById('club-season-select');
            if (clubSeasonSelect && rootState) {
                const ordered = [...rootState.leagues].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
                const signature = JSON.stringify(ordered.map(league => [league.id, league.name]));
                if (clubSeasonSelect.dataset.optionsSignature !== signature) {
                    clubSeasonSelect.innerHTML = ordered.map(league => `<option value="${league.id}">${league.name}</option>`).join('');
                    clubSeasonSelect.dataset.optionsSignature = signature;
                }
                clubSeasonSelect.value = appState.id;
            }

            updateRosterRefreshButton();

            const editionSelect = document.getElementById('elimination-edition-select');
            const title = document.getElementById('elimination-title');
            if (editionSelect && appState) {
                const ordered = [...(appState.bracketEditions || [])].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
                const signature = JSON.stringify(ordered.map(edition => [edition.id, edition.name]));
                if (editionSelect.dataset.optionsSignature !== signature) {
                    editionSelect.innerHTML = ordered.map(edition => `<option value="${edition.id}">${edition.name}</option>`).join('');
                    editionSelect.dataset.optionsSignature = signature;
                }
                editionSelect.value = appState.activeBracketId;
                const activeEdition = appState.bracketEditions.find(e => e.id === appState.activeBracketId);
                if (title) title.textContent = activeEdition?.name || 'Eliminatoria';
                const sizeSelect = document.getElementById('bracket-size-select');
                if (sizeSelect) {
                    const editionFormat = normalizeBracketFormat(
                        activeEdition?.format,
                        getBracketFormat(appState.bracket)
                    );
                    sizeSelect.value = editionFormat;
                }
            }
        }

        function renderDomesticLeagueControls() {
            const active = getActiveDomesticCompetition();
            const activeId = active?.id || 'liga1';
            const activeName = active?.name || (activeId === 'liga2' ? 'Liga 2' : 'Liga 1');

            const setButton = (id, activeState) => {
                const button = document.getElementById(id);
                if (!button) return;
                button.classList.toggle('active', activeState);
                button.setAttribute('aria-pressed', activeState ? 'true' : 'false');
            };

            setButton('domestic-switch-liga1', activeId === 'liga1');
            setButton('domestic-switch-liga2', activeId === 'liga2');
            setButton('results-switch-liga1', activeId === 'liga1');
            setButton('results-switch-liga2', activeId === 'liga2');

            const standingLabel = document.getElementById('standings-domestic-label');
            const resultsLabel = document.getElementById('results-domestic-label');
            if (standingLabel) standingLabel.textContent = activeName;
            if (resultsLabel) resultsLabel.textContent = activeName;
        }

        window.switchDomesticLeague = function(competitionId) {
            if (!appState || !competitionId || competitionId === appState.activeDomesticLeagueId) {
                renderDomesticLeagueControls();
                return;
            }

            syncActiveDomesticCompetition();
            const competition = bindDomesticCompetition(appState, competitionId);
            if (!competition) return;

            currentMatchday = 1;
            isEditingFixture = false;
            resetEditButton();

            renderAll();

            if (getActiveTabName() === 'resultados') {
                renderMatchdaySelect();
                renderCurrentMatchday();
            }

            showToast(`${competition.name} cargada`);
        };

        function getActiveTabName() {
            const active = document.querySelector('.tab-content.active');
            return active?.id?.replace(/^tab-/, '') || 'posiciones';
        }

        function renderActiveTabContent(tabName = getActiveTabName()) {
            switch (tabName) {
                case 'posiciones':
                    renderStandings();
                    break;
                case 'resultados':
                    bindDomesticCompetition(appState, appState?.activeDomesticLeagueId || 'liga1');
                    renderMatchdaySelect();
                    renderCurrentMatchday();
                    break;
                case 'eliminatoria':
                    renderBracket();
                    break;
                case 'estadisticas':
                    renderStats();
                    break;
                case 'premios':
                    renderAwards();
                    break;
                case 'face2face':
                    populateFace2FaceTeams();
                    renderFace2Face();
                    break;
                case 'club':
                    renderClubPage();
                    break;
                case 'equipos':
                    renderTeamsConfig();
                    break;
                case 'finanzas':
                    renderFinances();
                    break;
                case 'traspasos':
                    renderTransfers();
                    break;
            }
        }

        function renderAll() {
            // Actualiza siempre la navegación común, pero solo construye
            // el contenido pesado de la pestaña que el usuario está viendo.
            renderCompetitionSelectors();
            renderDomesticLeagueControls();
            renderActiveTabContent();
            applyCurrentEliminationBackground();
        }

        function calculateStandings() {
            const table = {};
            getActiveDomesticTeams().forEach(t => {
                table[t.id] = { ...t, pj: 0, g: 0, e: 0, p: 0, gf: 0, gc: 0, dg: 0, pts: 0 };
            });

            appState.matches.forEach(m => {
                if (m.homeGoals !== null && m.awayGoals !== null && m.homeGoals !== "" && m.awayGoals !== "") {
                    const hG = parseInt(m.homeGoals);
                    const aG = parseInt(m.awayGoals);
                    const home = table[m.homeId];
                    const away = table[m.awayId];
                    if(!home || !away) return; 
                    home.pj++; away.pj++;
                    home.gf += hG; home.gc += aG;
                    away.gf += aG; away.gc += hG;
                    if (hG > aG) { home.g++; away.p++; home.pts += 3; } 
                    else if (hG < aG) { away.g++; home.p++; away.pts += 3; } 
                    else { home.e++; away.e++; home.pts += 1; away.pts += 1; }
                }
            });

            let standings = Object.values(table).map(t => { t.dg = t.gf - t.gc; return t; });
            standings.sort((a, b) => {
                if (b.pts !== a.pts) return b.pts - a.pts;
                if (b.dg !== a.dg) return b.dg - a.dg;
                return b.gf - a.gf;
            });
            return standings;
        }

        function calculateStandingsForLeague(league) {
            const table = {};
            (league.teams || []).forEach(t => {
                table[t.id] = { ...t, pj: 0, g: 0, e: 0, p: 0, gf: 0, gc: 0, dg: 0, pts: 0 };
            });
            (league.matches || []).forEach(m => {
                if (m.homeGoals === null || m.awayGoals === null || m.homeGoals === '' || m.awayGoals === '') return;
                const home = table[m.homeId];
                const away = table[m.awayId];
                if (!home || !away) return;
                const hG = parseInt(m.homeGoals, 10);
                const aG = parseInt(m.awayGoals, 10);
                home.pj++; away.pj++;
                home.gf += hG; home.gc += aG;
                away.gf += aG; away.gc += hG;
                if (hG > aG) { home.g++; away.p++; home.pts += 3; }
                else if (aG > hG) { away.g++; home.p++; away.pts += 3; }
                else { home.e++; away.e++; home.pts++; away.pts++; }
            });
            return Object.values(table).map(t => ({ ...t, dg: t.gf - t.gc })).sort((a, b) => {
                if (b.pts !== a.pts) return b.pts - a.pts;
                if (b.dg !== a.dg) return b.dg - a.dg;
                return b.gf - a.gf;
            });
        }

        function captureTeamEditsFromDom() {
            if (!appState?.teams) return;
            appState.teams = appState.teams.map(team => {
                const nameInput = document.getElementById(`name-${team.id}`);
                const logoInput = document.getElementById(`logo-${team.id}`);
                if (!nameInput || !logoInput) return team;
                return {
                    ...team,
                    name: nameInput.value.trim() || team.name,
                    logo: logoInput.value.trim() || team.logo
                };
            });
        }

        function domesticCompetitionHasSavedData(competition) {
            const hasMatchData = (competition?.matches || []).some(match =>
                match.homeGoals !== null ||
                match.awayGoals !== null ||
                !!match.mvp ||
                (Array.isArray(match.lineupHome) && match.lineupHome.length > 0) ||
                (Array.isArray(match.lineupAway) && match.lineupAway.length > 0)
            );
            const hasMvps = Object.values(competition?.matchdayMvps || {}).some(Boolean);
            return hasMatchData || hasMvps;
        }

        function renderDomesticLeagueManager() {
            if (!appState) return;

            syncActiveDomesticCompetition();

            const liga1 = getDomesticCompetition(appState, 'liga1');
            const liga2 = getDomesticCompetition(appState, 'liga2');
            const liga1Ids = new Set(liga1?.teamIds || []);
            const liga2Ids = new Set(liga2?.teamIds || []);

            const count1 = document.getElementById('domestic-liga1-count');
            const count2 = document.getElementById('domestic-liga2-count');
            if (count1) {
                count1.max = appState.teams.length;
                count1.value = liga1?.participantCount ?? liga1Ids.size;
            }
            if (count2) {
                count2.max = appState.teams.length;
                count2.value = liga2?.participantCount ?? liga2Ids.size;
            }

            const renderList = (containerId, leagueId, selectedSet) => {
                const container = document.getElementById(containerId);
                if (!container) return;

                if (!appState.teams.length) {
                    container.innerHTML = '<div class="p-4 text-center text-slate-400 text-sm">No hay equipos creados en esta temporada.</div>';
                    return;
                }

                container.innerHTML = appState.teams.map(team => `
                    <label class="domestic-team-choice flex items-center gap-3 rounded-lg border border-slate-200 bg-white px-3 py-2 cursor-pointer">
                        <input type="checkbox"
                            data-domestic-league="${leagueId}"
                            value="${team.id}"
                            ${selectedSet.has(team.id) ? 'checked' : ''}
                            onchange="onDomesticTeamChoiceChange(this)"
                            class="w-4 h-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500">
                        <img src="${team.logo}" referrerpolicy="no-referrer"
                            class="w-8 h-8 object-contain rounded-full bg-white border border-slate-200"
                            onerror="this.src='https://placehold.co/32x32/e2e8f0/64748b?text=?'">
                        <span class="font-bold text-sm text-slate-700 flex-1 truncate">${team.name}</span>
                    </label>
                `).join('');
            };

            renderList('domestic-liga1-team-list', 'liga1', liga1Ids);
            renderList('domestic-liga2-team-list', 'liga2', liga2Ids);
            updateDomesticManagerCounts();
        }

        window.openDomesticLeagueManager = function() {
            if (!adminActionAllowed()) {
                showToast('Solo el administrador puede configurar las ligas.');
                return;
            }
            renderDomesticLeagueManager();
            document.getElementById('domestic-league-modal')?.classList.add('active');
        };

        window.onDomesticTeamChoiceChange = function(checkbox) {
            if (!checkbox?.checked) {
                updateDomesticManagerCounts();
                return;
            }

            // Un club solo puede pertenecer a una división doméstica.
            const otherLeague = checkbox.dataset.domesticLeague === 'liga1' ? 'liga2' : 'liga1';
            const other = document.querySelector(`input[data-domestic-league="${otherLeague}"][value="${CSS.escape(checkbox.value)}"]`);
            if (other) other.checked = false;
            updateDomesticManagerCounts();
        };

        window.updateDomesticManagerCounts = function() {
            const checked1 = [...document.querySelectorAll('input[data-domestic-league="liga1"]:checked')];
            const checked2 = [...document.querySelectorAll('input[data-domestic-league="liga2"]:checked')];
            const count1 = document.getElementById('domestic-liga1-count');
            const count2 = document.getElementById('domestic-liga2-count');
            const display1 = document.getElementById('domestic-liga1-selected-count');
            const display2 = document.getElementById('domestic-liga2-selected-count');

            if (display1) display1.textContent = `${checked1.length} equipo${checked1.length === 1 ? '' : 's'} seleccionado${checked1.length === 1 ? '' : 's'}`;
            if (display2) display2.textContent = `${checked2.length} equipo${checked2.length === 1 ? '' : 's'} seleccionado${checked2.length === 1 ? '' : 's'}`;

            const assigned = new Set([...checked1, ...checked2].map(input => input.value));
            const unassigned = (appState?.teams || []).filter(team => !assigned.has(team.id));
            const unassignedEl = document.getElementById('domestic-unassigned-teams');
            if (unassignedEl) {
                unassignedEl.textContent = unassigned.length
                    ? unassigned.map(team => team.name).join(', ')
                    : 'Ninguno';
            }

            const paintCount = (input, selectedCount) => {
                if (!input) return;
                const target = Math.max(0, parseInt(input.value, 10) || 0);
                input.classList.toggle('domestic-count-mismatch', target !== selectedCount);
            };
            paintCount(count1, checked1.length);
            paintCount(count2, checked2.length);
        };

        window.saveDomesticLeagueSetup = async function() {
            if (!adminActionAllowed()) {
                showToast('Solo el administrador puede configurar las ligas.');
                return;
            }

            syncActiveDomesticCompetition();

            const ids1 = [...document.querySelectorAll('input[data-domestic-league="liga1"]:checked')].map(input => input.value);
            const ids2 = [...document.querySelectorAll('input[data-domestic-league="liga2"]:checked')].map(input => input.value);
            const count1 = Math.max(0, parseInt(document.getElementById('domestic-liga1-count')?.value, 10) || 0);
            const count2 = Math.max(0, parseInt(document.getElementById('domestic-liga2-count')?.value, 10) || 0);

            if (count1 !== ids1.length) {
                showToast(`Liga 1: la cantidad indicada (${count1}) no coincide con los ${ids1.length} equipos seleccionados.`);
                return;
            }
            if (count2 !== ids2.length) {
                showToast(`Liga 2: la cantidad indicada (${count2}) no coincide con los ${ids2.length} equipos seleccionados.`);
                return;
            }

            const overlap = ids1.filter(id => ids2.includes(id));
            if (overlap.length) {
                showToast('Un equipo no puede jugar Liga 1 y Liga 2 al mismo tiempo.');
                return;
            }

            const liga1 = getDomesticCompetition(appState, 'liga1');
            const liga2 = getDomesticCompetition(appState, 'liga2');
            if (!liga1 || !liga2) return;

            const sameMembers = (oldIds, newIds) => {
                const a = [...(oldIds || [])].sort();
                const b = [...(newIds || [])].sort();
                return a.length === b.length && a.every((id, index) => id === b[index]);
            };

            const changed1 = !sameMembers(liga1.teamIds, ids1);
            const changed2 = !sameMembers(liga2.teamIds, ids2);

            const destructive1 = changed1 && domesticCompetitionHasSavedData(liga1);
            const destructive2 = changed2 && domesticCompetitionHasSavedData(liga2);

            if ((destructive1 || destructive2) && !confirm(
                'Hay resultados, alineaciones o MVP guardados en una liga cuya lista de equipos cambió.\n\n' +
                'Guardar esta configuración regenerará el calendario de esa liga y borrará esos datos.\n\n' +
                'La Copa/Eliminatoria NO se modificará.\n\n¿Deseas continuar?'
            )) {
                return;
            }

            const applySetup = (competition, ids, changed) => {
                competition.teamIds = [...ids];
                competition.participantCount = ids.length;

                if (changed) {
                    const teams = appState.teams.filter(team => ids.includes(team.id));
                    competition.matches = generateRoundRobinMatches(teams);
                    competition.matchdayMvps = {};
                }

                const maxTeams = ids.length;

                if (competition.id === 'liga2') {
                    competition.qualificationSlots = { champions: 0, europa: 0, relegation: 0 };
                } else {
                    const q = competition.qualificationSlots || { champions: 0, europa: 0, relegation: 1 };
                    const champions = Math.min(Math.max(0, parseInt(q.champions, 10) || 0), maxTeams);
                    const europa = Math.min(Math.max(0, parseInt(q.europa, 10) || 0), Math.max(0, maxTeams - champions));
                    const relegation = Math.min(
                        Math.max(0, parseInt(q.relegation, 10) || 0),
                        Math.max(0, maxTeams - champions - europa)
                    );
                    competition.qualificationSlots = { champions, europa, relegation };
                }
            };

            applySetup(liga1, ids1, changed1);
            applySetup(liga2, ids2, changed2);

            bindDomesticCompetition(appState, appState.activeDomesticLeagueId || 'liga1');
            currentMatchday = 1;
            isEditingFixture = false;
            resetEditButton();

            await saveToSupabase();
            closeModal('domestic-league-modal');
            renderAll();
            showToast('Liga 1 y Liga 2 guardadas para esta temporada.');
        };

        window.renameCurrentLeague = async function() {
            if (!adminActionAllowed()) {
                showToast('Solo el administrador puede renombrar temporadas.');
                return;
            }
            if (!appState || !rootState) return;

            const currentName = String(appState.name || '').trim();
            const value = prompt('Nuevo nombre de la liga o temporada:', currentName);
            if (value === null) return;

            const newName = value.trim();
            if (!newName) {
                showToast('El nombre no puede estar vacío.');
                return;
            }
            if (newName === currentName) return;

            appState.name = newName;
            const storedLeague = rootState.leagues.find(league => league.id === appState.id);
            if (storedLeague) storedLeague.name = newName;

            renderCompetitionSelectors();
            showToast(`Temporada renombrada a "${newName}"`);
            scheduleSeasonSwitchSave();
        };

        window.createNewLeague = async function() {
            captureTeamEditsFromDom();
            const suggested = suggestNextSeasonName();
            const name = prompt('Nombre de la nueva liga o temporada:', suggested);
            if (name === null) return;
            const cleanName = name.trim() || suggested;
            const copyTeams = confirm(`¿Quieres copiar los equipos y plantillas de "${appState.name}"?\n\nAceptar: copiar equipos.\nCancelar: crear la liga vacía.`);
            const sourceTeams = copyTeams ? appState.teams : [];
            const newLeague = createLeagueState(cleanName, sourceTeams);
            rootState.leagues.push(newLeague);
            syncActiveDomesticCompetition();
            syncActiveBracketEdition();
            activateLeague(newLeague.id);

            renderAll();
            showToast(`Liga ${cleanName} creada`);
            scheduleSeasonSwitchSave();
        };

        let seasonSwitchSaveTimer = null;

        function scheduleSeasonSwitchSave() {
            // Los espectadores solo están navegando; no deben intentar cambiar
            // activeLeagueId global en Supabase.
            if (!isAdmin || !isAuthenticatedUser(currentUser?.id)) return;

            if (seasonSwitchSaveTimer) {
                clearTimeout(seasonSwitchSaveTimer);
            }

            seasonSwitchSaveTimer = setTimeout(() => {
                seasonSwitchSaveTimer = null;
                saveToSupabase();
            }, 220);
        }

        window.switchLeagueSeason = async function(leagueId) {
            if (!rootState || !leagueId || leagueId === appState.id) return;

            // Solo hay inputs de nombre/logo que capturar si la pestaña Equipos
            // está realmente abierta. Evita búsquedas DOM innecesarias al navegar.
            if (document.getElementById('tab-equipos')?.classList.contains('active')) {
                captureTeamEditsFromDom();
            }

            syncActiveDomesticCompetition();
            syncActiveBracketEdition();

            // El cambio de estado es local y debe sentirse instantáneo.
            activateLeague(leagueId);

            // Cada espectador conserva su propia eliminatoria seleccionada.
            if (!isAdmin) {
                applyViewerEliminationSelection(appState);
            }

            // Pintamos primero la nueva temporada.
            renderAll();
            showToast(`Temporada ${appState.name} cargada`);

            // Supabase se sincroniza después y varios cambios rápidos se agrupan.
            scheduleSeasonSwitchSave();
        };

        window.deleteLeague = async function(leagueId, historyType = 'league') {
            if (!rootState || !Array.isArray(rootState.leagues)) return;
            if (rootState.leagues.length <= 1) {
                showToast('Debe quedar al menos una liga guardada');
                return;
            }

            const league = rootState.leagues.find(l => l.id === leagueId);
            if (!league) return;
            const confirmed = confirm(`¿Eliminar la liga "${league.name}"?\n\nSe borrarán sus resultados, estadísticas y eliminatorias. Esta acción no se puede deshacer.`);
            if (!confirmed) return;

            const wasActive = appState?.id === leagueId;
            rootState.leagues = rootState.leagues.filter(l => l.id !== leagueId);

            if (wasActive) {
                const fallback = [...rootState.leagues].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))[0];
                activateLeague(fallback.id);
            } else {
                rootState.activeLeagueId = appState.id;
            }

            await saveToSupabase();
            renderAll();
            showToast(`Liga ${league.name} eliminada`);
            window.openHistory(historyType);
        };

        window.renameCurrentElimination = async function() {
            if (!adminActionAllowed()) {
                showToast('Solo el administrador puede renombrar eliminatorias.');
                return;
            }
            if (!appState || !Array.isArray(appState.bracketEditions)) return;

            syncActiveBracketEdition();
            const edition = appState.bracketEditions.find(item => item.id === appState.activeBracketId);
            if (!edition) {
                showToast('No hay una eliminatoria activa.');
                return;
            }

            const currentName = String(edition.name || '').trim();
            const value = prompt('Nuevo nombre de la eliminatoria:', currentName);
            if (value === null) return;

            const newName = value.trim();
            if (!newName) {
                showToast('El nombre no puede estar vacío.');
                return;
            }
            if (newName === currentName) return;

            edition.name = newName;

            await saveToSupabase();
            renderAll();
            showToast(`Eliminatoria renombrada a "${newName}"`);
        };

        window.createNewElimination = async function() {
            if (window.autoSaveBracket) {
                await window.autoSaveBracket({ persist: false, rerender: false });
            }
            syncActiveBracketEdition();

            const defaultName = `Eliminatoria ${appState.bracketEditions.length + 1}`;
            const name = prompt('Nombre de la nueva eliminatoria:', defaultName);
            if (name === null) return;
            const cleanName = name.trim() || defaultName;

            const currentFormat = getBracketFormat(appState.bracket);
            const defaultFormatAnswer = currentFormat === PRELIMINARY_BRACKET_FORMAT ? 'PRE' : currentFormat;
            const sizeAnswer = prompt(
                'Formato de la nueva eliminatoria:\n\nPRE = ronda preliminar (12 equipos)\n8 = 8 llaves / 16 equipos\n4 = 4 llaves / 8 equipos\n2 = 2 llaves / 4 equipos\n1 = 1 llave / 2 equipos',
                defaultFormatAnswer
            );
            if (sizeAnswer === null) return;

            const rawFormat = String(sizeAnswer).trim().toLowerCase();
            const isPreliminary = ['pre', 'p', 'prelim', 'preliminar', 'prelim12', '12'].includes(rawFormat);
            const numericFormat = parseInt(rawFormat, 10);
            if (!isPreliminary && ![1, 2, 4, 8].includes(numericFormat)) {
                showToast('Formato inválido. Usa PRE, 8, 4, 2 o 1.');
                return;
            }

            const requestedFormat = isPreliminary ? PRELIMINARY_BRACKET_FORMAT : String(numericFormat);
            const edition = createBracketEdition(cleanName, null, requestedFormat);
            appState.bracketEditions.push(edition);
            appState.activeBracketId = edition.id;
            appState.bracket = edition.data;

            // Crear la eliminatoria es una acción explícita. Su cuadro vacío
            // inicial queda como base confirmada; lo que se edite después espera Guardar.
            rememberCommittedBracketEdition(appState, edition, true);

            renderCompetitionSelectors();
            renderBracket();
            applyCurrentEliminationBackground();
            showToast(`${cleanName} creada · ${getBracketFormatLabel(requestedFormat)}`);
            scheduleEliminationSwitchSave();
        };

        let eliminationSwitchSaveTimer = null;

        function scheduleEliminationSwitchSave() {
            if (!isAdmin || !isAuthenticatedUser(currentUser?.id)) return;

            if (eliminationSwitchSaveTimer) {
                clearTimeout(eliminationSwitchSaveTimer);
            }

            eliminationSwitchSaveTimer = setTimeout(() => {
                eliminationSwitchSaveTimer = null;
                saveToSupabase();
            }, 180);
        }

        window.switchEliminationEdition = async function(editionId) {
            if (!editionId || !appState || !Array.isArray(appState.bracketEditions)) return;
            if (editionId === appState.activeBracketId) return;

            const edition = appState.bracketEditions.find(e => e.id === editionId);
            if (!edition) return;

            const savedFormat = normalizeBracketFormat(
                edition.format,
                getBracketFormat(edition.data || initDefaultBracket())
            );
            const savedSize = savedFormat === PRELIMINARY_BRACKET_FORMAT
                ? 4
                : normalizeEditionInitialTies(
                    edition.initialTies,
                    getBracketInitialTies(edition.data || initDefaultBracket())
                );

            // ESPECTADOR: cambiar de eliminatoria es navegación local.
            // No toca Supabase, no sincroniza el cuadro anterior y no sigue al admin.
            if (!isAdmin || !isAuthenticatedUser(currentUser?.id)) {
                appState.activeBracketId = edition.id;
                appState.bracket = normalizeBracketData(edition.data || initDefaultBracket(savedFormat));
                appState.bracket.format = savedFormat;
                appState.bracket.initialTies = savedSize;

                rememberViewerEliminationSelection(appState.id, edition.id);

                renderCompetitionSelectors();
                renderBracket();
                applyCurrentEliminationBackground();
                applyAdminUiRestrictions();
                return;
            }

            // ADMIN: todos los inputs del bracket actualizan el estado en tiempo real.
            // Cancelamos timers viejos y NO volvemos a leer el DOM completo, evitando
            // que resultados de una edición terminen escritos en otra.
            cancelPendingBracketSave();
            if (eliminationSwitchSaveTimer) {
                clearTimeout(eliminationSwitchSaveTimer);
                eliminationSwitchSaveTimer = null;
            }

            syncActiveBracketEdition();

            appState.activeBracketId = edition.id;
            appState.bracket = normalizeBracketData(edition.data || initDefaultBracket(savedFormat));
            appState.bracket.format = savedFormat;
            appState.bracket.initialTies = savedSize;

            edition.format = savedFormat;
            edition.initialTies = savedSize;
            edition.data = appState.bracket;

            renderCompetitionSelectors();
            renderBracket();
            applyCurrentEliminationBackground();
            updateBracketSaveButtonState();
            showToast(
                isActiveBracketDirty()
                    ? `${edition.name} cargada · cambios pendientes`
                    : `${edition.name} cargada · ${getBracketFormatLabel(savedFormat)}`
            );

            // Solo guarda la selección activa/metadata de navegación.
            // getPersistableState excluye cualquier borrador de resultados.
            scheduleEliminationSwitchSave();
        };

        window.deleteElimination = async function(editionId) {
            if (!appState || !Array.isArray(appState.bracketEditions)) return;
            if (appState.bracketEditions.length <= 1) {
                showToast('Debe quedar al menos una eliminatoria guardada');
                return;
            }

            if (window.autoSaveBracket) await window.autoSaveBracket();
            syncActiveBracketEdition();
            const edition = appState.bracketEditions.find(e => e.id === editionId);
            if (!edition) return;
            const confirmed = confirm(`¿Eliminar la eliminatoria "${edition.name}"?\n\nSe borrará todo su cuadro, resultados y estadísticas. Esta acción no se puede deshacer.`);
            if (!confirmed) return;

            const wasActive = appState.activeBracketId === editionId;
            appState.bracketEditions = appState.bracketEditions.filter(e => e.id !== editionId);
            forgetBracketEditionState(appState.id, editionId);

            if (wasActive) {
                const fallback = [...appState.bracketEditions].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))[0];
                appState.activeBracketId = fallback.id;
                appState.bracket = normalizeBracketData(fallback.data || initDefaultBracket());
            } else {
                const activeEdition = appState.bracketEditions.find(e => e.id === appState.activeBracketId);
                if (activeEdition) appState.bracket = normalizeBracketData(activeEdition.data || initDefaultBracket());
            }

            await saveToSupabase();
            renderAll();
            showToast(`${edition.name} eliminada`);
            window.openHistory('elimination');
        };

        function getBracketChampion(league, bracket) {
            if (!bracket?.final) return null;
            const final = bracket.final;

            // Cuando solo existe una llave, la final es ida y vuelta:
            // no declaramos campeón hasta que estén cargados los cuatro marcadores.
            const isTwoLeggedFinal = getBracketInitialTies(bracket) === 1 && final.hScoreIda !== undefined;
            if (isTwoLeggedFinal) {
                const requiredScores = [
                    final.hScoreIda,
                    final.aScoreIda,
                    final.hScoreVuelta,
                    final.aScoreVuelta
                ];
                if (requiredScores.some(value => value === null || value === undefined || value === '')) {
                    return null;
                }
            }

            if (final.hScore === null || final.aScore === null || final.hScore === '' || final.aScore === '') return null;
            const h = parseInt(final.hScore, 10);
            const a = parseInt(final.aScore, 10);
            if (Number.isNaN(h) || Number.isNaN(a) || h === a) return null;
            const winnerId = h > a ? final.home : final.away;
            return (league.teams || []).find(t => t.id === winnerId) || null;
        }

        function formatHistoryDate(value) {
            if (!value) return '';
            try { return new Date(value).toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric' }); }
            catch { return ''; }
        }

        window.openLeagueFromHistory = async function(leagueId, targetTab = 'posiciones') {
            closeModal('history-modal');
            await window.switchLeagueSeason(leagueId);
            switchTab(targetTab);
        };

        window.openEliminationFromHistory = async function(editionId) {
            closeModal('history-modal');
            await window.switchEliminationEdition(editionId);
            switchTab('eliminatoria');
        };

        window.openHistory = function(type) {
            const modal = document.getElementById('history-modal');
            const title = document.getElementById('history-modal-title');
            const subtitle = document.getElementById('history-modal-subtitle');
            const content = document.getElementById('history-modal-content');
            if (!modal || !content) return;

            if (['league', 'results', 'stats', 'face2face'].includes(type)) {
                const historyConfig = {
                    league: { tab: 'posiciones', title: 'Historial de Ligas', subtitle: 'Selecciona una temporada para volver a verla.', action: 'Ver temporada' },
                    results: { tab: 'resultados', title: 'Historial de Resultados', subtitle: 'Selecciona una temporada para consultar sus resultados.', action: 'Ver resultados' },
                    stats: { tab: 'estadisticas', title: 'Historial de Estadísticas', subtitle: 'Selecciona una temporada para consultar sus estadísticas.', action: 'Ver estadísticas' },
                    face2face: { tab: 'face2face', title: 'Historial Face to Face', subtitle: 'Selecciona una temporada para consultar sus enfrentamientos.', action: 'Ver Face to Face' }
                };
                const config = historyConfig[type];
                const targetTab = config.tab;
                title.textContent = config.title;
                subtitle.textContent = config.subtitle;
                const leagues = [...rootState.leagues].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
                content.innerHTML = leagues.map(league => {
                    const standings = calculateStandingsForLeague(league);
                    const played = (league.matches || []).filter(m => m.homeGoals !== null && m.awayGoals !== null && m.homeGoals !== '' && m.awayGoals !== '').length;
                    const total = (league.matches || []).length;
                    const finished = total > 0 && played === total;
                    const leader = standings[0];
                    const leaderText = played === 0 ? 'Sin resultados todavía' : (leader ? `${finished ? 'Campeón' : 'Líder'}: ${leader.name}` : 'Sin clasificación todavía');
                    return `
                        <div class="bg-white border ${league.id === appState.id ? 'border-emerald-400 ring-1 ring-emerald-200' : 'border-slate-200'} rounded-xl p-4 mb-3 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                            <div class="min-w-0">
                                <div class="flex items-center gap-2 flex-wrap">
                                    <h4 class="font-bold text-slate-800 text-lg">${league.name}</h4>
                                    ${league.id === appState.id ? '<span class="text-[10px] uppercase font-bold bg-emerald-100 text-emerald-700 px-2 py-1 rounded-full">Actual</span>' : ''}
                                </div>
                                <div class="text-sm text-slate-500 mt-1">${leaderText}</div>
                                <div class="text-xs text-slate-400 mt-1">${league.teams.length} equipos · ${played}/${total} partidos jugados ${league.createdAt ? `· creada ${formatHistoryDate(league.createdAt)}` : ''}</div>
                            </div>
                            <div class="shrink-0 flex flex-wrap items-center gap-2">
                                <button onclick="openLeagueFromHistory('${league.id}', '${targetTab}')" class="bg-slate-800 hover:bg-slate-700 text-white font-semibold px-4 py-2 rounded-lg text-sm flex items-center justify-center gap-2">
                                    <i class="fa-solid fa-eye"></i> ${config.action}
                                </button>
                                ${rootState.leagues.length > 1 ? `
                                <button onclick="deleteLeague('${league.id}', '${type}')" class="bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 font-semibold px-3 py-2 rounded-lg text-sm flex items-center justify-center gap-2" title="Eliminar ${league.name}">
                                    <i class="fa-solid fa-trash-can"></i> Eliminar
                                </button>` : ''}
                            </div>
                        </div>`;
                }).join('') || '<p class="text-slate-500 text-center py-8">Todavía no hay temporadas guardadas.</p>';
            } else {
                title.textContent = 'Historial de Eliminatorias';
                subtitle.textContent = `Temporada ${appState.name}`;
                const editions = [...(appState.bracketEditions || [])].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
                content.innerHTML = editions.map(edition => {
                    const champion = getBracketChampion(appState, edition.data);
                    return `
                        <div class="bg-white border ${edition.id === appState.activeBracketId ? 'border-violet-400 ring-1 ring-violet-200' : 'border-slate-200'} rounded-xl p-4 mb-3 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                            <div class="min-w-0">
                                <div class="flex items-center gap-2 flex-wrap">
                                    <h4 class="font-bold text-slate-800 text-lg">${edition.name}</h4>
                                    ${edition.id === appState.activeBracketId ? '<span class="text-[10px] uppercase font-bold bg-violet-100 text-violet-700 px-2 py-1 rounded-full">Actual</span>' : ''}
                                </div>
                                <div class="text-sm text-slate-500 mt-1">${champion ? `Campeón: ${champion.name}` : 'En curso / sin campeón definido'}</div>
                                <div class="text-xs text-slate-400 mt-1">${edition.createdAt ? `Creada ${formatHistoryDate(edition.createdAt)}` : ''}</div>
                            </div>
                            <div class="shrink-0 flex flex-wrap items-center gap-2">
                                <button onclick="openEliminationFromHistory('${edition.id}')" class="bg-slate-800 hover:bg-slate-700 text-white font-semibold px-4 py-2 rounded-lg text-sm flex items-center justify-center gap-2">
                                    <i class="fa-solid fa-eye"></i> Ver eliminatoria
                                </button>
                                ${appState.bracketEditions.length > 1 ? `
                                <button onclick="deleteElimination('${edition.id}')" class="bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 font-semibold px-3 py-2 rounded-lg text-sm flex items-center justify-center gap-2" title="Eliminar ${edition.name}">
                                    <i class="fa-solid fa-trash-can"></i> Eliminar
                                </button>` : ''}
                            </div>
                        </div>`;
                }).join('') || '<p class="text-slate-500 text-center py-8">Todavía no hay eliminatorias guardadas.</p>';
            }
            modal.classList.add('active');
        };

        function getQualificationSlots() {
            const parseSlot = (value, fallback) => {
                const parsed = parseInt(value, 10);
                return Number.isFinite(parsed) && parsed >= 0 ? parsed : fallback;
            };

            if (appState?.activeDomesticLeagueId === 'liga2') {
                const liga1 = getDomesticCompetition(appState, 'liga1');
                const liga1Relegation = parseSlot(liga1?.qualificationSlots?.relegation, 1);
                return { champions: 0, europa: 0, relegation: liga1Relegation };
            }

            const source = appState?.qualificationSlots || {};
            return {
                champions: parseSlot(source.champions, 4),
                europa: parseSlot(source.europa, 2),
                relegation: parseSlot(source.relegation, 1)
            };
        }

        function renderQualificationControls(teamCount = appState?.teams?.length || 0) {
            const isLiga1 = appState?.activeDomesticLeagueId !== 'liga2';

            const footer = document.getElementById('qualification-footer');
            const europeanLegend = document.getElementById('european-qualification-legend');
            const relegationLegend = document.getElementById('relegation-legend');
            const promotionLegend = document.getElementById('promotion-legend');
            const adminControls = document.getElementById('qualification-admin-controls');

            if (footer) footer.style.display = '';

            europeanLegend?.classList.toggle('hidden', !isLiga1);
            relegationLegend?.classList.toggle('hidden', !isLiga1);
            promotionLegend?.classList.toggle('hidden', isLiga1);
            adminControls?.classList.toggle('hidden', !isLiga1);

            const slots = getQualificationSlots();

            // Liga 2 solo muestra "Ascenso"; no tiene cupos europeos.
            if (!isLiga1) {
                const promotionDisplay = document.getElementById('promotion-slot-display');
                if (promotionDisplay) {
                    promotionDisplay.textContent = `${slots.relegation} ${slots.relegation === 1 ? 'equipo' : 'equipos'}`;
                }
                return;
            }
            const championsInput = document.getElementById('qualification-champions-input');
            const europaInput = document.getElementById('qualification-europa-input');
            const relegationInput = document.getElementById('qualification-relegation-input');
            const championsDisplay = document.getElementById('champions-slot-display');
            const europaDisplay = document.getElementById('europa-slot-display');
            const relegationDisplay = document.getElementById('relegation-slot-display');

            if (championsInput) {
                championsInput.value = slots.champions;
                championsInput.max = Math.max(0, teamCount);
            }
            if (europaInput) {
                europaInput.value = slots.europa;
                europaInput.max = Math.max(0, teamCount);
            }
            if (relegationInput) {
                relegationInput.value = slots.relegation;
                relegationInput.max = Math.max(0, teamCount);
            }

            if (championsDisplay) {
                championsDisplay.textContent = `${slots.champions} ${slots.champions === 1 ? 'equipo' : 'equipos'}`;
            }
            if (europaDisplay) {
                europaDisplay.textContent = `${slots.europa} ${slots.europa === 1 ? 'equipo' : 'equipos'}`;
            }
            if (relegationDisplay) {
                relegationDisplay.textContent = `${slots.relegation} ${slots.relegation === 1 ? 'equipo' : 'equipos'}`;
            }
        }

        window.updateQualificationSlots = async function() {
            if (!adminActionAllowed()) {
                showToast('Solo el administrador puede cambiar los cupos europeos.');
                renderQualificationControls();
                return;
            }

            if (appState?.activeDomesticLeagueId === 'liga2') {
                showToast('Liga 2 no clasifica a Champions League ni Europa League.');
                renderQualificationControls();
                return;
            }

            const teamCount = Math.max(0, getActiveDomesticTeams().length);
            const championsInput = document.getElementById('qualification-champions-input');
            const europaInput = document.getElementById('qualification-europa-input');
            const relegationInput = document.getElementById('qualification-relegation-input');

            let champions = Math.max(0, parseInt(championsInput?.value, 10) || 0);
            let europa = Math.max(0, parseInt(europaInput?.value, 10) || 0);
            let relegation = Math.max(0, parseInt(relegationInput?.value, 10) || 0);

            champions = Math.min(champions, teamCount);
            europa = Math.min(europa, Math.max(0, teamCount - champions));

            const maxRelegation = Math.max(0, teamCount - champions - europa);
            relegation = Math.min(relegation, maxRelegation);

            appState.qualificationSlots = { champions, europa, relegation };

            renderStandings();
            await saveToSupabase();

            showToast(`Cupos guardados: ${champions} Champions · ${europa} Europa · ${relegation} Descenso/Ascenso`);
        };

        function renderStandings() {
            const standings = calculateStandings();
            standingsBody.innerHTML = '';

            const qualificationSlots = getQualificationSlots();
            const championsSlots = Math.min(qualificationSlots.champions, standings.length);
            const europaSlots = Math.min(
                qualificationSlots.europa,
                Math.max(0, standings.length - championsSlots)
            );
            const movementSlots = Math.min(
                qualificationSlots.relegation || 0,
                standings.length
            );
            renderQualificationControls(standings.length);
            if (standings.length === 0) {
                standingsBody.innerHTML = `<tr><td colspan="10" class="p-8 text-center text-slate-500"><i class="fa-solid fa-shield-halved text-2xl mb-2"></i><div>Esta liga todavía no tiene equipos.</div></td></tr>`;
                return;
            }
            standings.forEach((team, index) => {
                const row = document.createElement('tr');
                let rowRankClass = "rank-none";
                const isLiga2 = appState?.activeDomesticLeagueId === 'liga2';

                if (isLiga2) {
                    // Liga 2: ascienden los primeros N según el descenso de Liga 1.
                    if (movementSlots > 0 && index < movementSlots) {
                        rowRankClass = "rank-promotion";
                    }
                } else {
                    if (index < championsSlots) {
                        rowRankClass = "rank-champions";
                    } else if (index < championsSlots + europaSlots) {
                        rowRankClass = "rank-europa";
                    }

                    // Los últimos N descienden. La raya roja tiene prioridad.
                    if (movementSlots > 0 && index >= standings.length - movementSlots) {
                        rowRankClass = "rank-relegation";
                    }
                }

                row.className = `hover:bg-slate-50 transition-colors even:bg-slate-50/50 ${rowRankClass}`;
                let rankClass = "text-slate-600"; let bgClass = "bg-slate-200";
                if(index === 0) { rankClass = "text-amber-500"; bgClass = "bg-amber-100"; }
                if(index === 1) { rankClass = "text-slate-400"; bgClass = "bg-slate-200"; }
                if(index === 2) { rankClass = "text-amber-700"; bgClass = "bg-orange-100"; }

                row.innerHTML = `
                    <td class="p-3 md:p-4 text-center border-l-0"><span class="inline-flex items-center justify-center w-8 h-8 rounded-full ${bgClass} ${rankClass} font-bold text-sm">${index + 1}</span></td>
                    <td class="p-3 md:p-4"><button type="button" onclick="openClubPage('${team.id}')" class="flex items-center gap-3 text-left group"><img src="${team.logo}" alt="${team.name}" class="team-logo rounded-full bg-white border border-slate-200 shadow-sm" onerror="this.src='https://placehold.co/32x32/ccc/fff?text=?'"><span class="font-semibold text-slate-800 group-hover:text-indigo-600 group-hover:underline">${team.name}</span></button></td>
                    <td class="p-3 md:p-4 text-center font-medium">${team.pj}</td>
                    <td class="p-3 md:p-4 text-center hidden md:table-cell text-slate-500">${team.g}</td>
                    <td class="p-3 md:p-4 text-center hidden md:table-cell text-slate-500">${team.e}</td>
                    <td class="p-3 md:p-4 text-center hidden md:table-cell text-slate-500">${team.p}</td>
                    <td class="p-3 md:p-4 text-center hidden sm:table-cell text-slate-500">${team.gf}</td>
                    <td class="p-3 md:p-4 text-center hidden sm:table-cell text-slate-500">${team.gc}</td>
                    <td class="p-3 md:p-4 text-center font-medium ${team.dg > 0 ? 'text-emerald-600' : (team.dg < 0 ? 'text-red-500' : 'text-slate-500')}">${team.dg > 0 ? '+'+team.dg : team.dg}</td>
                    <td class="p-3 md:p-4 text-center font-bold text-lg text-emerald-700 bg-emerald-50/50">${team.pts}</td>
                `;
                standingsBody.appendChild(row);
            });
        }

        function getActiveResultsCompetition() {
            return getActiveDomesticCompetition(appState);
        }

        function getActiveResultsMatches() {
            const competition = getActiveResultsCompetition();
            return Array.isArray(competition?.matches) ? competition.matches : [];
        }

        function getResultsMatchdaySelect() {
            return document.getElementById('matchday-select');
        }

        function getAvailableMatchdays() {
            return [...new Set(
                getActiveResultsMatches()
                    .map(match => Number(match.round))
                    .filter(round => Number.isFinite(round) && round > 0)
            )].sort((a, b) => a - b);
        }

        function getMaxMatchday() {
            const rounds = getAvailableMatchdays();
            return rounds.length ? rounds[rounds.length - 1] : 0;
        }

        function renderMatchdaySelect() {
            const select = getResultsMatchdaySelect();
            if (!select) return;

            const rounds = getAvailableMatchdays();
            select.innerHTML = '';

            if (!rounds.length) {
                const option = document.createElement('option');
                option.value = '1';
                option.textContent = 'Sin fechas';
                option.selected = true;
                select.appendChild(option);
                select.disabled = true;
                currentMatchday = 1;
                return;
            }

            select.disabled = false;

            if (!rounds.includes(Number(currentMatchday))) {
                currentMatchday = rounds[0];
            }

            rounds.forEach(round => {
                const option = document.createElement('option');
                option.value = String(round);
                option.text = `Fecha ${round}`;
                option.textContent = `Fecha ${round}`;
                select.appendChild(option);
            });

            const selectedIndex = Math.max(0, rounds.indexOf(Number(currentMatchday)));
            select.selectedIndex = selectedIndex;
            select.value = String(rounds[selectedIndex]);
            select.setAttribute('aria-label', `Fecha ${rounds[selectedIndex]}`);
            select.title = `Fecha ${rounds[selectedIndex]}`;
        }

        window.generateRandomFixtures = async function() {
            if (!adminActionAllowed()) return;

            const competition = getActiveResultsCompetition();
            const domesticTeams = getActiveDomesticTeams();

            if (!appState || !competition || domesticTeams.length < 2) {
                showToast('Configura al menos 2 equipos en esta liga para generar los partidos');
                return;
            }

            const currentMatches = Array.isArray(competition.matches) ? competition.matches : [];
            const currentMvps = competition.matchdayMvps && typeof competition.matchdayMvps === 'object'
                ? competition.matchdayMvps
                : {};

            const hasSavedMatchData = currentMatches.some(match =>
                match.homeGoals !== null ||
                match.awayGoals !== null ||
                !!match.mvp ||
                (Array.isArray(match.lineupHome) && match.lineupHome.length > 0) ||
                (Array.isArray(match.lineupAway) && match.lineupAway.length > 0)
            );
            const hasMatchdayMvps = Object.values(currentMvps).some(Boolean);
            const hasSavedData = hasSavedMatchData || hasMatchdayMvps;

            const warning = hasSavedData
                ? `Ya existen resultados, MVP o alineaciones guardadas en ${competition.name || 'esta liga'}.\n\nGenerar un nuevo calendario aleatorio reemplazará todos los cruces de esta división y borrará esos datos. Las eliminatorias no se modificarán.\n\n¿Deseas continuar?`
                : `¿Generar aleatoriamente todos los partidos de ${competition.name || 'esta liga'}?\n\nSe creará un calendario completo de ida y vuelta solo con los equipos asignados a esta división.`;

            if (!confirm(warning)) return;

            const shuffledTeams = [...domesticTeams];
            for (let i = shuffledTeams.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                [shuffledTeams[i], shuffledTeams[j]] = [shuffledTeams[j], shuffledTeams[i]];
            }

            const generatedMatches = generateRoundRobinMatches(shuffledTeams);

            // Guardar directamente en Liga 1 o Liga 2 activa.
            competition.matches = generatedMatches;
            competition.matchdayMvps = {};
            competition.participantCount = (competition.teamIds || []).length;

            // Las partes antiguas de la app todavía leen appState.matches.
            bindDomesticCompetition(appState, competition.id);

            currentMatchday = generatedMatches.length
                ? Math.min(...generatedMatches.map(match => Number(match.round) || 1))
                : 1;

            isEditingFixture = false;
            resetEditButton();

            // Mostrar el resultado inmediatamente.
            renderDomesticLeagueControls();
            renderMatchdaySelect();
            renderCurrentMatchday();

            const saved = await saveToSupabase();
            if (saved === false) {
                showToast('El calendario se generó, pero no pudo guardarse en Supabase');
                return;
            }

            showToast(`Calendario aleatorio de ${competition.name || 'la liga'} generado correctamente`);
        };

        window.handleMatchdayChange = function() {
            const select = getResultsMatchdaySelect();
            if (!select || select.disabled) return;

            const value = Number(select.value);
            if (!Number.isFinite(value) || value < 1) return;

            currentMatchday = value;
            isEditingFixture = false;
            resetEditButton();
            renderCurrentMatchday();
        };

        window.changeMatchday = function(delta) {
            const select = getResultsMatchdaySelect();
            const rounds = getAvailableMatchdays();
            if (!select || !rounds.length) return;

            if (!select.options.length || !select.value) {
                renderMatchdaySelect();
            }

            let currentIndex = rounds.indexOf(Number(currentMatchday));
            if (currentIndex < 0) currentIndex = 0;

            const nextIndex = currentIndex + Number(delta || 0);
            if (nextIndex < 0 || nextIndex >= rounds.length) return;

            currentMatchday = rounds[nextIndex];
            select.value = String(currentMatchday);
            isEditingFixture = false;
            resetEditButton();
            renderCurrentMatchday();
        };

        function resetEditButton() {
            const btn = document.getElementById('btn-edit-fixture');
            if (btn) { btn.innerHTML = '<i class="fa-solid fa-pen"></i> Editar Cruces'; btn.className = "px-3 py-1.5 text-xs font-semibold bg-indigo-100 hover:bg-indigo-200 text-indigo-700 rounded-md transition-colors flex items-center gap-1"; }
        }

        window.toggleEditFixture = function() {
            isEditingFixture = !isEditingFixture;
            const btn = document.getElementById('btn-edit-fixture');
            if(isEditingFixture) {
                btn.innerHTML = '<i class="fa-solid fa-xmark"></i> Cancelar Edición'; btn.className = "px-3 py-1.5 text-xs font-semibold bg-rose-100 hover:bg-rose-200 text-rose-700 rounded-md transition-colors flex items-center gap-1";
            } else { resetEditButton(); }
            renderCurrentMatchday();
        };

        window.renderCurrentMatchday = function() {
            const liveMatchdaySelect = getResultsMatchdaySelect();
            if (!liveMatchdaySelect) return;

            // Si el usuario entra directamente a Resultados, el selector puede
            // seguir vacío aunque los partidos ya existan. Reconstruirlo primero.
            if (!liveMatchdaySelect.options.length || !liveMatchdaySelect.value) {
                renderMatchdaySelect();
            }

            const availableRounds = getAvailableMatchdays();

            if (availableRounds.length) {
                const selectedRound = Number(liveMatchdaySelect.value);
                currentMatchday = availableRounds.includes(selectedRound)
                    ? selectedRound
                    : availableRounds[0];

                liveMatchdaySelect.value = String(currentMatchday);

                // Refuerzo para navegadores que renderizan el select mientras la
                // pestaña estaba oculta.
                if (!liveMatchdaySelect.value) {
                    renderMatchdaySelect();
                    liveMatchdaySelect.value = String(currentMatchday);
                }
            } else {
                currentMatchday = 1;
            }

            const domesticTeams = getActiveDomesticTeams();
            const activeResultsMatches = getActiveResultsMatches();

            // Mantener compatibilidad con el resto del código.
            appState.matches = activeResultsMatches;

            const roundMatches = activeResultsMatches.filter(
                m => Number(m.round) === Number(currentMatchday)
            );
            matchesContainer.innerHTML = '';

            const activeCompetition = getActiveResultsCompetition();
            if (activeCompetition) {
                if (!activeCompetition.matchdayMvps || typeof activeCompetition.matchdayMvps !== 'object') {
                    activeCompetition.matchdayMvps = {};
                }
                appState.matchdayMvps = activeCompetition.matchdayMvps;
            } else if (!appState.matchdayMvps) {
                appState.matchdayMvps = {};
            }
            const mvpContainer = document.getElementById('matchday-mvp-container');
            const actionContainer = document.getElementById('results-action-container');

            if (getMaxMatchday() === 0) {
                restingTeamContainer.innerHTML = `<div class="flex items-center justify-center gap-2 text-slate-600"><i class="fa-solid fa-calendar-xmark"></i><span>${domesticTeams.length < 2 ? 'Configura al menos 2 equipos para esta liga.' : 'Esta liga todavía no tiene un calendario generado.'}</span></div>`;
                restingTeamContainer.className = "mb-4 p-4 bg-slate-50 rounded-lg text-center font-medium border border-slate-200";
                mvpContainer.innerHTML = '';
                actionContainer.innerHTML = '';
                return;
            }

            const playingTeams = new Set();
            roundMatches.forEach(m => { playingTeams.add(m.homeId); playingTeams.add(m.awayId); });
            const restingTeam = domesticTeams.find(t => !playingTeams.has(t.id));
            
            if (restingTeam) {
                let restingText = isEditingFixture ? "Equipo Libre estimado:" : "Equipo Libre esta fecha:";
                restingTeamContainer.innerHTML = `<div class="flex items-center justify-center gap-3"><i class="fa-solid fa-mug-hot"></i><span>${restingText} <strong>${restingTeam.name}</strong></span><img src="${restingTeam.logo}" class="w-6 h-6 rounded-full inline-block object-contain bg-white"></div>`;
                restingTeamContainer.className = "mb-4 p-4 bg-emerald-50 rounded-lg text-emerald-800 text-center font-medium border border-emerald-100";
            } else { restingTeamContainer.innerHTML = ''; }

            if (isEditingFixture) {
                actionContainer.innerHTML = `<button onclick="saveFixture()" class="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 px-6 rounded-lg shadow-md transition-colors flex items-center gap-2"><i class="fa-solid fa-check"></i> Confirmar Cruces</button>`;
                mvpContainer.innerHTML = ''; 
            } else {
                actionContainer.innerHTML = `<button data-admin-only onclick="saveResults()" class="bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 px-6 rounded-lg shadow-md transition-colors flex items-center gap-2"><i class="fa-solid fa-floppy-disk"></i> Guardar Resultados de la Fecha</button>`;
                
                let allPlayersOptions = `<option value="">-- Seleccionar MVP de la Fecha --</option>`;
                domesticTeams.forEach(t => {
                    if(t.players && t.players.length) {
                        allPlayersOptions += `<optgroup label="${t.name}">`;
                        t.players.forEach(p => {
                            allPlayersOptions += `<option value="${p.id}" ${appState.matchdayMvps[currentMatchday] === p.id ? 'selected' : ''}>${p.name}</option>`;
                        });
                        allPlayersOptions += `</optgroup>`;
                    }
                });
                
                mvpContainer.innerHTML = `
                    <div class="bg-amber-50 p-3 rounded-lg border border-amber-200 flex flex-col sm:flex-row justify-between items-center gap-3 shadow-sm">
                        <div class="font-bold text-amber-800 flex items-center gap-2"><i class="fa-solid fa-star text-amber-500"></i> Mejor Jugador de la Fecha ${currentMatchday}</div>
                        <select onchange="saveMatchdayMvp(this.value)" class="bg-white border border-amber-300 text-slate-800 text-sm rounded-lg focus:ring-amber-500 p-2 font-semibold w-full sm:w-auto outline-none">${allPlayersOptions}</select>
                    </div>
                `;
            }

            roundMatches.forEach(m => {
                const home = appState.teams.find(t => t.id === m.homeId) || appState.teams[0];
                const away = appState.teams.find(t => t.id === m.awayId) || appState.teams[1];
                const card = document.createElement('div');
                card.className = "bg-white border border-slate-200 rounded-xl p-4 shadow-sm hover:shadow-md transition-shadow flex items-center justify-between";
                
                if (isEditingFixture) {
                    const getOptions = (selectedId) => domesticTeams.map(t => `<option value="${t.id}" ${t.id === selectedId ? 'selected' : ''}>${t.name}</option>`).join('');
                    card.innerHTML = `
                        <div class="flex flex-col items-center gap-2 w-[45%]"><select data-fixture-match="${m.id}" data-side="home" class="w-full text-sm border border-slate-300 rounded-lg bg-slate-50 focus:ring-emerald-500 p-2 font-semibold text-slate-700 text-center">${getOptions(m.homeId)}</select></div>
                        <div class="flex items-center gap-2 w-[10%] justify-center"><span class="font-bold text-slate-400">VS</span></div>
                        <div class="flex flex-col items-center gap-2 w-[45%]"><select data-fixture-match="${m.id}" data-side="away" class="w-full text-sm border border-slate-300 rounded-lg bg-slate-50 focus:ring-emerald-500 p-2 font-semibold text-slate-700 text-center">${getOptions(m.awayId)}</select></div>
                    `;
                } else {
                    let matchMvpOptions = `<option value="">- MVP del Partido -</option>`;
                    [home, away].forEach(t => {
                        if(t.players && t.players.length) {
                            matchMvpOptions += `<optgroup label="${t.name}">`;
                            t.players.forEach(p => {
                                matchMvpOptions += `<option value="${p.id}" ${m.mvp === p.id ? 'selected' : ''}>${p.name}</option>`;
                            });
                            matchMvpOptions += `</optgroup>`;
                        }
                    });

                    card.innerHTML = `
                        <div class="flex flex-col items-center gap-2 w-1/3"><img src="${home.logo}" class="team-logo-lg rounded-full shadow-sm bg-white border border-slate-100" onerror="this.src='https://placehold.co/48x48/ccc/fff?text=?'"><span class="font-semibold text-center text-sm truncate w-full" title="${home.name}">${home.name}</span></div>
                        <div class="flex flex-col items-center gap-2 w-1/3 justify-center">
                            <div class="flex items-center gap-2">
                                <input type="number" min="0" data-match-id="${m.id}" data-type="home" value="${m.homeGoals !== null ? m.homeGoals : ''}" onchange="autoSaveResults()" class="score-input w-12 h-12 text-center text-xl font-bold border border-slate-300 rounded-lg bg-slate-50 focus:bg-white focus:ring-2 focus:ring-emerald-500 focus:outline-none transition-all"><span class="font-bold text-slate-400">-</span><input type="number" min="0" data-match-id="${m.id}" data-type="away" value="${m.awayGoals !== null ? m.awayGoals : ''}" onchange="autoSaveResults()" class="score-input w-12 h-12 text-center text-xl font-bold border border-slate-300 rounded-lg bg-slate-50 focus:bg-white focus:ring-2 focus:ring-emerald-500 focus:outline-none transition-all">
                            </div>
                            <button onclick="openLineup('${m.id}', false)" class="text-xs bg-slate-800 text-white px-3 py-1 rounded hover:bg-slate-700 mt-1 mb-1 shadow-sm"><i class="fa-solid fa-chess-board"></i> 11 Inicial</button>
                            <select class="text-[10px] sm:text-xs border border-amber-300 bg-amber-50 text-amber-900 rounded p-1 w-full max-w-[120px] outline-none" onchange="saveMatchMvp('${m.id}', this.value)">
                                ${matchMvpOptions}
                            </select>
                        </div>
                        <div class="flex flex-col items-center gap-2 w-1/3"><img src="${away.logo}" class="team-logo-lg rounded-full shadow-sm bg-white border border-slate-100" onerror="this.src='https://placehold.co/48x48/ccc/fff?text=?'"><span class="font-semibold text-center text-sm truncate w-full" title="${away.name}">${away.name}</span></div>
                    `;
                }
                matchesContainer.appendChild(card);
            });

            if(isEditingFixture) { document.querySelectorAll('select[data-fixture-match]').forEach(sel => { sel.addEventListener('change', () => { updateRestingTeamEstimation(); }); }); }
        };

        window.saveMatchdayMvp = async function(playerId) {
            if (!appState.matchdayMvps) appState.matchdayMvps = {};
            appState.matchdayMvps[currentMatchday] = playerId === "" ? null : playerId;
            await saveToSupabase();
            showToast("MVP de la Fecha actualizado");
            renderStats();
        };

        window.saveMatchMvp = async function(matchId, playerId) {
            const match = appState.matches.find(m => m.id === matchId);
            if (match) {
                match.mvp = playerId === "" ? null : playerId;
                await saveToSupabase();
                showToast("MVP del Partido actualizado");
                renderStats();
            }
        };

        function updateRestingTeamEstimation() {
            const selects = document.querySelectorAll('select[data-fixture-match]');
            const selectedTeams = new Set();
            selects.forEach(s => selectedTeams.add(s.value));
            const restingTeams = getActiveDomesticTeams().filter(t => !selectedTeams.has(t.id));
            if(restingTeams.length === 1) {
                restingTeamContainer.innerHTML = `<div class="flex items-center justify-center gap-3"><i class="fa-solid fa-mug-hot"></i><span>Equipo Libre estimado: <strong>${restingTeams[0].name}</strong></span><img src="${restingTeams[0].logo}" class="w-6 h-6 rounded-full inline-block object-contain bg-white"></div>`;
                restingTeamContainer.className = "mb-4 p-4 bg-emerald-50 rounded-lg text-emerald-800 text-center font-medium border border-emerald-100";
            } else if(restingTeams.length === 0) {
                 restingTeamContainer.innerHTML = `<div class="flex items-center justify-center gap-3 text-red-600"><i class="fa-solid fa-triangle-exclamation"></i><span>Error: Hay equipos repetidos. Todos deben jugar y uno descansar.</span></div>`;
                restingTeamContainer.className = "mb-4 p-4 bg-red-50 rounded-lg text-red-800 text-center font-medium border border-red-200";
            } else {
                 restingTeamContainer.innerHTML = `<div class="flex items-center justify-center gap-3 text-amber-600"><i class="fa-solid fa-triangle-exclamation"></i><span>Atención: Varios equipos sin partido o selecciones incompletas.</span></div>`;
                restingTeamContainer.className = "mb-4 p-4 bg-amber-50 rounded-lg text-amber-800 text-center font-medium border border-amber-200";
            }
        }

        function renderTeamsConfig() {
            teamsGrid.innerHTML = '';
            appState.teams.forEach(team => {
                const card = document.createElement('div');
                card.className = "bg-white p-4 rounded-xl border border-slate-200 shadow-sm";
                card.innerHTML = `
                    <div class="flex items-center gap-4 mb-4"><img src="${team.logo}" class="w-16 h-16 rounded-full object-contain bg-slate-50 border border-slate-200" id="preview-${team.id}" onerror="this.src='https://placehold.co/64x64/ccc/fff?text=?'"><h3 class="font-bold text-slate-700 text-lg">Equipo ${team.id.replace('t', '')}</h3></div>
                    <div class="space-y-3">
                        <div><label class="block text-xs font-semibold text-slate-500 uppercase mb-1">Nombre del Equipo</label><input type="text" id="name-${team.id}" value="${team.name}" onchange="autoSaveTeams()" class="w-full bg-slate-50 border border-slate-300 text-slate-900 text-sm rounded-lg focus:ring-emerald-500 focus:border-emerald-500 block p-2.5"></div>
                        <div><label class="block text-xs font-semibold text-slate-500 uppercase mb-1">URL del Escudo</label><input type="text" id="logo-${team.id}" value="${team.logo}" onchange="document.getElementById('preview-${team.id}').src=this.value; autoSaveTeams()" class="w-full bg-slate-50 border border-slate-300 text-slate-900 text-sm rounded-lg focus:ring-emerald-500 focus:border-emerald-500 block p-2.5"></div>
                        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-2">
                            <button onclick="openClubPage('${team.id}')" class="w-full sm:col-span-2 bg-indigo-600 text-white text-sm py-2 rounded-lg hover:bg-indigo-700 transition font-semibold"><i class="fa-solid fa-house-flag"></i> Ver Página del Equipo</button>
                            <button onclick="openRoster('${team.id}')" class="w-full bg-slate-800 text-white text-sm py-2 rounded-lg hover:bg-slate-700 transition"><i class="fa-solid fa-users"></i> Editar Plantilla</button>
                            <button onclick="openTeamTrophies('${team.id}')" class="w-full bg-amber-500 text-white text-sm py-2 rounded-lg hover:bg-amber-600 transition font-semibold"><i class="fa-solid fa-trophy"></i> Trofeos</button>
                            <button onclick="deleteTeam('${team.id}')" class="w-full sm:col-span-2 bg-rose-600 text-white text-sm py-2 rounded-lg hover:bg-rose-700 transition font-semibold"><i class="fa-solid fa-trash-can"></i> Eliminar Equipo</button>
                        </div>
                    </div>
                `;
                teamsGrid.appendChild(card);
            });
        }


        // --- TROFEOS / PALMARÉS DE EQUIPOS ---
        function getTeamTrophyKey(team) {
            return team?.clubKey || team?.id || '';
        }

        function ensureTeamTrophyStore() {
            if (!rootState) return {};
            if (!rootState.teamTrophies || typeof rootState.teamTrophies !== 'object' || Array.isArray(rootState.teamTrophies)) {
                rootState.teamTrophies = {};
            }
            return rootState.teamTrophies;
        }

        function getTeamTrophies(team) {
            if (!team) return [];
            const store = ensureTeamTrophyStore();
            const key = getTeamTrophyKey(team);
            if (!Array.isArray(store[key])) store[key] = [];
            return store[key];
        }

        function escapeTeamTrophyText(value) {
            return String(value ?? '')
                .replace(/&/g, '&amp;')
                .replace(/</g, '&lt;')
                .replace(/>/g, '&gt;')
                .replace(/"/g, '&quot;')
                .replace(/'/g, '&#039;');
        }

        let pendingTeamTrophyImageData = '';

        function teamTrophyPlaceholder(size = 180, label = 'Trofeo') {
            return `https://placehold.co/${size}x${Math.round(size * 1.1)}/f8fafc/94a3b8?text=${encodeURIComponent(label)}`;
        }

        function getTeamTrophyEntries(trophy) {
            if (Array.isArray(trophy?.entries) && trophy.entries.length) return trophy.entries;
            if (trophy?.season || trophy?.detail) {
                return [{ id: makeId('teamtrophyrow'), season: trophy.season || '', detail: trophy.detail || '', iconImg: '' }];
            }
            return [];
        }

        function getTeamTrophyLatestEntry(trophy) {
            const entries = [...getTeamTrophyEntries(trophy)];
            entries.sort((a, b) => String(b.season || '').localeCompare(String(a.season || ''), 'es', { numeric: true }));
            return entries[0] || null;
        }

        function getTeamTrophyTotalWins(trophies) {
            return (trophies || []).reduce((sum, trophy) => sum + Math.max(1, parseInt(trophy?.times, 10) || 1), 0);
        }

        function normalizeTeamTrophyTitleKey(value) {
            return String(value || '')
                .normalize('NFD')
                .replace(/[\u0300-\u036f]/g, '')
                .toLowerCase()
                .replace(/[^a-z0-9]+/g, ' ')
                .trim();
        }

        function getTeamTrophySeasonList(trophy) {
            return getTeamTrophyEntries(trophy)
                .map(entry => String(entry?.season || '').trim())
                .filter(Boolean);
        }

        function getTeamTrophyLatestSeason(trophy) {
            const seasons = getTeamTrophySeasonList(trophy);
            if (!seasons.length) return trophy?.season || '';
            return [...seasons].sort((a, b) =>
                String(b).localeCompare(String(a), 'es', { numeric: true })
            )[0] || '';
        }

        function getTeamTrophyPlayerEntries(trophy, playerId) {
            const entries = getTeamTrophyEntries(trophy);

            // Datos nuevos: cada edición sabe qué jugadores la ganaron.
            const explicit = entries.filter(entry =>
                Array.isArray(entry?.winnerPlayerIds) &&
                entry.winnerPlayerIds.includes(playerId)
            );

            if (explicit.length) return explicit;

            // Compatibilidad con copas creadas antes de guardar ganadores por fila.
            if (Array.isArray(trophy?.awardedPlayerIds) && trophy.awardedPlayerIds.includes(playerId)) {
                return entries;
            }

            return [];
        }

        function cloneTeamTrophyEntriesForPlayer(trophy, playerId) {
            return getTeamTrophyPlayerEntries(trophy, playerId).map((entry, index) => ({
                id: `teamawardrow_${trophy.id}_${entry.id || index}_${playerId}`,
                season: entry.season || '',
                detail: entry.detail || '',
                iconImg: entry.iconImg || ''
            }));
        }

        function syncTeamTrophyToPlayers(team, trophy) {
            if (!team || !trophy) return 0;

            const store = getAwardsStore();
            const sourceIds = new Set([
                trophy.id,
                ...(Array.isArray(trophy.sourceTrophyIds) ? trophy.sourceTrophyIds : [])
            ].filter(Boolean));

            // Jugadores que ganaron al menos una de las ediciones de esta copa.
            const linkedPlayerIds = new Set();
            getTeamTrophyEntries(trophy).forEach(entry => {
                (entry.winnerPlayerIds || []).forEach(playerId => {
                    if (playerId) linkedPlayerIds.add(playerId);
                });
            });

            // Compatibilidad con el modelo anterior.
            (trophy.awardedPlayerIds || []).forEach(playerId => {
                if (playerId) linkedPlayerIds.add(playerId);
            });

            let synced = 0;

            // Limpiar copias automáticas antiguas en jugadores que ya no estén
            // vinculados a ninguna edición de esta copa.
            Object.keys(store).forEach(playerId => {
                if (!Array.isArray(store[playerId])) store[playerId] = [];
                if (linkedPlayerIds.has(playerId)) return;

                store[playerId] = store[playerId].filter(award => !(
                    award?.sourceType === 'team-trophy' &&
                    sourceIds.has(award?.sourceTeamTrophyId)
                ));
            });

            // IMPORTANTE: recorrer LOS JUGADORES VINCULADOS, no solo las claves
            // que ya existían en playerAwards. Así un jugador sin premios previos
            // recibe automáticamente su primera copa.
            linkedPlayerIds.forEach(playerId => {
                if (!Array.isArray(store[playerId])) {
                    store[playerId] = [];
                }

                const awards = store[playerId];
                const matching = awards.filter(award =>
                    award?.sourceType === 'team-trophy' &&
                    sourceIds.has(award?.sourceTeamTrophyId)
                );

                const playerEntries = cloneTeamTrophyEntriesForPlayer(trophy, playerId);
                if (!playerEntries.length) return;

                const existing = matching[0] || null;
                const linkedAward = {
                    ...(existing || {}),
                    id: existing?.id || `teamaward_${trophy.id}_${playerId}`,
                    title: trophy.title || 'Trofeo',
                    times: Math.max(1, playerEntries.length),
                    trophyImg: trophy.trophyImg || '',
                    createdAt: existing?.createdAt || trophy.createdAt || new Date().toISOString(),
                    sourceType: 'team-trophy',
                    sourceTeamTrophyId: trophy.id,
                    sourceTeamId: team.id,
                    sourceLeagueId: existing?.sourceLeagueId || appState?.id || '',
                    sourceAutomatic: true,
                    entries: playerEntries
                };

                // Una sola copia automática de esta copa por jugador.
                store[playerId] = awards.filter(award => !matching.includes(award));
                store[playerId].push(linkedAward);
                synced++;
            });

            return synced;
        }

        let teamTrophyAwardRepairSaveTimer = null;

        function findTeamForTrophyClubKey(clubKey) {
            if (!clubKey || !rootState) return null;

            const activeMatch = (appState?.teams || []).find(team =>
                getTeamTrophyKey(team) === clubKey
            );
            if (activeMatch) return activeMatch;

            const leagues = [...(rootState.leagues || [])].sort(
                (a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
            );

            for (const league of leagues) {
                const team = (league.teams || []).find(item =>
                    getTeamTrophyKey(item) === clubKey
                );
                if (team) return team;
            }

            return null;
        }

        function syncAllTeamTrophiesToPlayers() {
            if (!rootState) return false;

            const trophyStore = ensureTeamTrophyStore();
            const awardStore = getAwardsStore();
            const before = JSON.stringify(awardStore);

            Object.entries(trophyStore).forEach(([clubKey, trophies]) => {
                if (!Array.isArray(trophies) || !trophies.length) return;

                const team = findTeamForTrophyClubKey(clubKey);
                if (!team) return;

                trophies.forEach(trophy => {
                    syncTeamTrophyToPlayers(team, trophy);
                });
            });

            return JSON.stringify(awardStore) !== before;
        }

        function scheduleTeamTrophyAwardRepairSave() {
            if (!isAdmin || !isAuthenticatedUser(currentUser?.id)) return;
            if (teamTrophyAwardRepairSaveTimer) return;

            teamTrophyAwardRepairSaveTimer = setTimeout(async () => {
                teamTrophyAwardRepairSaveTimer = null;
                await saveToSupabase();
            }, 0);
        }

        function repairTeamTrophyAwardsIfNeeded() {
            const repaired = syncAllTeamTrophiesToPlayers();
            if (repaired) {
                scheduleTeamTrophyAwardRepairSave();
            }
            return repaired;
        }

        // Borrar un premio en la ficha de UN jugador también debe eliminar su
        // vinculación como ganador. De lo contrario, el sincronizador lo crea
        // otra vez al renderizar o guardar. El trofeo del club y los demás
        // ganadores no se modifican.
        function unlinkTeamTrophyAwardForPlayer(playerId, sourceTrophyId) {
            if (!rootState || !playerId || !sourceTrophyId) return false;
            let changed = false;

            Object.values(ensureTeamTrophyStore()).forEach(trophies => {
                if (!Array.isArray(trophies)) return;
                trophies.forEach(trophy => {
                    const sourceIds = [
                        trophy?.id,
                        ...(Array.isArray(trophy?.sourceTrophyIds) ? trophy.sourceTrophyIds : [])
                    ];
                    if (!sourceIds.includes(sourceTrophyId)) return;

                    (Array.isArray(trophy.entries) ? trophy.entries : []).forEach(entry => {
                        if (!Array.isArray(entry.winnerPlayerIds) || !entry.winnerPlayerIds.includes(playerId)) return;
                        entry.winnerPlayerIds = entry.winnerPlayerIds.filter(id => id !== playerId);
                        changed = true;
                    });

                    // Datos anteriores guardaban los ganadores también a nivel de copa.
                    // Hay que quitar la vinculación de ambos sitios para impedir
                    // que la compatibilidad histórica vuelva a restaurar el premio.
                    if (Array.isArray(trophy.awardedPlayerIds) && trophy.awardedPlayerIds.includes(playerId)) {
                        trophy.awardedPlayerIds = trophy.awardedPlayerIds.filter(id => id !== playerId);
                        changed = true;
                    }
                });
            });
            return changed;
        }

        function removeTeamTrophyFromPlayers(trophyOrId) {
            const trophy = typeof trophyOrId === 'object' ? trophyOrId : null;
            const sourceIds = new Set([
                trophy?.id || trophyOrId,
                ...(Array.isArray(trophy?.sourceTrophyIds) ? trophy.sourceTrophyIds : [])
            ].filter(Boolean));

            const store = getAwardsStore();
            let removed = 0;
            Object.keys(store).forEach(playerId => {
                const awards = Array.isArray(store[playerId]) ? store[playerId] : [];
                const filtered = awards.filter(award => !(
                    award?.sourceType === 'team-trophy' &&
                    sourceIds.has(award?.sourceTeamTrophyId)
                ));
                removed += awards.length - filtered.length;
                store[playerId] = filtered;
            });
            return removed;
        }

        window.previewTeamTrophy = function(value = '') {
            const preview = document.getElementById('team-trophy-preview');
            if (!preview) return;
            const source = pendingTeamTrophyImageData || String(value || '').trim();
            preview.src = source || teamTrophyPlaceholder(180, 'Trofeo');
            preview.onerror = () => {
                preview.onerror = null;
                preview.src = teamTrophyPlaceholder(180, 'Trofeo');
            };
        };

        window.handleTeamTrophyFile = async function(event) {
            const file = event.target.files?.[0];
            event.target.value = '';
            if (!file) return;
            if (!file.type.startsWith('image/')) return showToast('Selecciona una imagen válida');
            try {
                pendingTeamTrophyImageData = await readAndCompressAwardTrophy(file);
                const input = document.getElementById('team-trophy-img');
                if (input) input.value = '';
                window.previewTeamTrophy('');
            } catch (error) {
                console.error(error);
                showToast(error.message || 'No se pudo procesar la imagen del trofeo');
            }
        };

        window.clearTeamTrophyImage = function() {
            pendingTeamTrophyImageData = '';
            const input = document.getElementById('team-trophy-img');
            if (input) input.value = '';
            window.previewTeamTrophy('');
        };

        function updateTeamTrophyEntryPreview(row) {
            const preview = row?.querySelector('[data-team-trophy-entry-preview]');
            if (!preview) return;
            const source = row.dataset.teamTrophyEntryImage || '';
            preview.src = source || awardPlaceholder(64, 'Img');
            preview.onerror = () => {
                preview.onerror = null;
                preview.src = awardPlaceholder(64, 'Img');
            };
        }

        window.updateTeamTrophyEntryImageUrl = function(input) {
            const row = input.closest('.award-entry-editor-row');
            if (!row) return;
            row.dataset.teamTrophyEntryImage = input.value.trim();
            updateTeamTrophyEntryPreview(row);
        };

        window.handleTeamTrophyEntryImageFile = async function(event) {
            const file = event.target.files?.[0];
            const row = event.target.closest('.award-entry-editor-row');
            event.target.value = '';
            if (!file || !row) return;
            if (!file.type.startsWith('image/')) return showToast('Selecciona una imagen válida');
            try {
                row.dataset.teamTrophyEntryImage = await readAndCompressAwardEntryImage(file);
                const input = row.querySelector('[data-team-trophy-entry-icon-url]');
                if (input) input.value = '';
                updateTeamTrophyEntryPreview(row);
            } catch (error) {
                console.error(error);
                showToast(error.message || 'No se pudo procesar la imagen pequeña');
            }
        };

        window.clearTeamTrophyEntryImage = function(button) {
            const row = button.closest('.award-entry-editor-row');
            if (!row) return;
            row.dataset.teamTrophyEntryImage = '';
            const input = row.querySelector('[data-team-trophy-entry-icon-url]');
            if (input) input.value = '';
            updateTeamTrophyEntryPreview(row);
        };

        window.addTeamTrophyEntryRow = function(season = '', detail = '', iconImg = '', entryId = '', winnerPlayerIds = []) {
            const editor = document.getElementById('team-trophy-entries-editor');
            if (!editor) return;

            const team = appState?.teams?.find(t => t.id === currentTrophyTeamId);
            if (!season && !detail && !iconImg && team) {
                season = appState?.name || '';
                detail = team.name || '';
                iconImg = team.logo || '';
            }

            const row = document.createElement('div');
            row.className = 'award-entry-editor-row';
            row.dataset.teamTrophyEntryImage = iconImg || '';
            row.dataset.teamTrophyEntryId = entryId || '';
            row.dataset.teamTrophyWinnerPlayerIds = JSON.stringify(
                Array.isArray(winnerPlayerIds) ? winnerPlayerIds.filter(Boolean) : []
            );

            const urlValue = String(iconImg || '').startsWith('data:image/') ? '' : (iconImg || '');
            const previewSource = iconImg || awardPlaceholder(64, 'Img');

            row.innerHTML = `
                <input data-team-trophy-entry-season type="text" value="${escapeTransferText(season)}" placeholder="Año / temporada" class="w-full bg-white border border-slate-300 text-slate-900 text-sm rounded-lg p-2 focus:ring-amber-500 focus:border-amber-500">
                <input data-team-trophy-entry-detail type="text" value="${escapeTransferText(detail)}" placeholder="Club / detalle" class="w-full bg-white border border-slate-300 text-slate-900 text-sm rounded-lg p-2 focus:ring-amber-500 focus:border-amber-500">
                <div class="award-entry-image-controls">
                    <img data-team-trophy-entry-preview src="${escapeTransferText(previewSource)}" class="award-entry-image-preview" alt="Vista previa" onerror="this.src='https://placehold.co/64x64/f8fafc/94a3b8?text=Img'">
                    <div class="min-w-0 flex-1">
                        <input data-team-trophy-entry-icon-url type="text" value="${escapeTransferText(urlValue)}" placeholder="URL de imagen pequeña" oninput="updateTeamTrophyEntryImageUrl(this)" class="w-full bg-white border border-slate-300 text-slate-900 text-xs rounded-lg p-1.5 focus:ring-amber-500 focus:border-amber-500">
                        <div class="flex gap-1 mt-1">
                            <label class="cursor-pointer bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 px-2 py-1 rounded text-[10px] font-bold">
                                <i class="fa-solid fa-upload mr-1"></i>Subir
                                <input type="file" accept="image/*" class="hidden" onchange="handleTeamTrophyEntryImageFile(event)">
                            </label>
                            <button type="button" onclick="clearTeamTrophyEntryImage(this)" class="bg-slate-100 hover:bg-slate-200 text-slate-600 border border-slate-300 px-2 py-1 rounded text-[10px] font-bold"><i class="fa-solid fa-eraser mr-1"></i>Quitar</button>
                        </div>
                    </div>
                </div>
                <button type="button" onclick="this.closest('.award-entry-editor-row').remove()" class="award-entry-editor-delete w-9 h-9 rounded-lg bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 flex items-center justify-center" title="Eliminar fila"><i class="fa-solid fa-trash text-xs"></i></button>
            `;
            editor.appendChild(row);
        };

        function resetTeamTrophyForm() {
            editingTeamTrophyId = null;
            pendingTeamTrophyImageData = '';

            const name = document.getElementById('team-trophy-name');
            const times = document.getElementById('team-trophy-times');
            const img = document.getElementById('team-trophy-img');
            const editor = document.getElementById('team-trophy-entries-editor');

            if (name) name.value = '';
            if (times) times.value = '1';
            if (img) img.value = '';
            if (editor) editor.innerHTML = '';

            window.previewTeamTrophy('');
            window.addTeamTrophyEntryRow();

            const title = document.getElementById('team-trophy-modal-title');
            const saveBtn = document.getElementById('team-trophy-save-btn');
            const cancelBtn = document.getElementById('team-trophy-cancel-edit');
            if (title) title.textContent = 'Nuevo trofeo del equipo';
            if (saveBtn) saveBtn.innerHTML = '<i class="fa-solid fa-floppy-disk"></i> Guardar trofeo';
            if (cancelBtn) cancelBtn.classList.add('hidden');
        }

        function renderTeamTrophyManager() {
            const team = appState?.teams?.find(t => t.id === currentTrophyTeamId);
            const list = document.getElementById('team-trophy-list');
            const count = document.getElementById('team-trophy-count');
            if (!team || !list) return;

            const trophies = [...getTeamTrophies(team)].sort((a, b) => {
                const sa = getTeamTrophyLatestSeason(a);
                const sb = getTeamTrophyLatestSeason(b);
                return String(sb).localeCompare(String(sa), 'es', { numeric: true }) ||
                    new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
            });

            const totalWins = getTeamTrophyTotalWins(trophies);
            if (count) {
                count.textContent = `${totalWins} ${totalWins === 1 ? 'copa' : 'copas'} · ${trophies.length} ${trophies.length === 1 ? 'competición' : 'competiciones'}`;
            }

            if (!trophies.length) {
                list.innerHTML = `<div class="text-center py-10 text-slate-400 border border-dashed border-slate-300 rounded-xl bg-white/70"><i class="fa-solid fa-trophy text-4xl mb-3 text-amber-400 opacity-70"></i><p class="font-semibold">Este equipo todavía no tiene copas registradas.</p><p class="text-xs mt-1">Al volver a añadir la misma competición, se acumulará en una sola categoría.</p></div>`;
                return;
            }

            list.innerHTML = trophies.map(trophy => {
                const visual = trophy.trophyImg
                    ? `<img src="${escapeTeamTrophyText(trophy.trophyImg)}" class="team-trophy-row-img" alt="Trofeo" referrerpolicy="no-referrer" onerror="this.outerHTML='<div class=&quot;team-trophy-row-fallback&quot;><i class=&quot;fa-solid fa-trophy&quot;></i></div>'">`
                    : `<div class="team-trophy-row-fallback"><i class="fa-solid fa-trophy"></i></div>`;

                const seasons = getTeamTrophySeasonList(trophy);
                const times = Math.max(1, parseInt(trophy.times, 10) || 1);
                const linked = new Set(
                    getTeamTrophyEntries(trophy)
                        .flatMap(entry => entry.winnerPlayerIds || [])
                        .filter(Boolean)
                ).size;

                return `<div class="team-trophy-row">
                    ${visual}
                    <div class="min-w-0 flex-1">
                        <div class="font-black text-slate-800 text-sm truncate">${times}X ${escapeTeamTrophyText(trophy.title)}</div>
                        <div class="text-[11px] font-bold text-amber-600 mt-0.5 leading-relaxed">${escapeTeamTrophyText(seasons.length ? seasons.join(' · ') : 'Temporadas no indicadas')}</div>
                        <div class="text-[10px] text-slate-400 mt-1"><i class="fa-solid fa-users mr-1"></i>${linked} jugadores vinculados</div>
                    </div>
                    <div class="flex items-center gap-1">
                        <button onclick="editTeamTrophy('${escapeTeamTrophyText(trophy.id)}')" class="w-9 h-9 rounded-md text-indigo-500 hover:text-indigo-700 hover:bg-indigo-50 flex items-center justify-center" title="Editar trofeo acumulado"><i class="fa-solid fa-pen"></i></button>
                        <button onclick="deleteTeamTrophy('${escapeTeamTrophyText(trophy.id)}')" class="w-9 h-9 rounded-md text-red-500 hover:text-red-700 hover:bg-red-50 flex items-center justify-center" title="Eliminar trofeo"><i class="fa-solid fa-trash"></i></button>
                    </div>
                </div>`;
            }).join('');
        }

        window.openTeamTrophies = function(teamId) {
            const team = appState?.teams?.find(t => t.id === teamId);
            if (!team) return;
            currentTrophyTeamId = teamId;
            const subtitle = document.getElementById('team-trophy-modal-team');
            if (subtitle) subtitle.textContent = `Equipo: ${team.name}`;
            resetTeamTrophyForm();
            renderTeamTrophyManager();
            document.getElementById('team-trophy-modal')?.classList.add('active');
        };

        window.editTeamTrophy = function(trophyId) {
            const team = appState?.teams?.find(t => t.id === currentTrophyTeamId);
            if (!team) return;
            const trophy = getTeamTrophies(team).find(item => item.id === trophyId);
            if (!trophy) return;

            editingTeamTrophyId = trophyId;
            pendingTeamTrophyImageData = trophy.trophyImg?.startsWith('data:image/') ? trophy.trophyImg : '';

            document.getElementById('team-trophy-modal-title').textContent = 'Editar trofeo del equipo';
            document.getElementById('team-trophy-name').value = trophy.title || '';
            document.getElementById('team-trophy-times').value = Math.max(1, parseInt(trophy.times, 10) || 1);
            document.getElementById('team-trophy-img').value = trophy.trophyImg?.startsWith('data:image/') ? '' : (trophy.trophyImg || '');

            const editor = document.getElementById('team-trophy-entries-editor');
            if (editor) editor.innerHTML = '';

            const entries = getTeamTrophyEntries(trophy);
            if (entries.length) {
                entries.forEach(entry => window.addTeamTrophyEntryRow(
                    entry.season || '',
                    entry.detail || '',
                    entry.iconImg || '',
                    entry.id || '',
                    entry.winnerPlayerIds || []
                ));
            } else {
                window.addTeamTrophyEntryRow();
            }

            window.previewTeamTrophy(trophy.trophyImg || '');
            document.getElementById('team-trophy-save-btn').innerHTML = '<i class="fa-solid fa-floppy-disk"></i> Guardar cambios';
            document.getElementById('team-trophy-cancel-edit').classList.remove('hidden');
            document.getElementById('team-trophy-name')?.focus();
        };

        window.cancelTeamTrophyEdit = function() {
            resetTeamTrophyForm();
        };

        window.saveTeamTrophy = async function() {
            if (!adminActionAllowed()) return;

            const team = appState?.teams?.find(t => t.id === currentTrophyTeamId);
            if (!team) return;

            const title = (document.getElementById('team-trophy-name')?.value || '').trim();
            const requestedTimes = Math.max(1, parseInt(document.getElementById('team-trophy-times')?.value, 10) || 1);
            const imageUrl = (document.getElementById('team-trophy-img')?.value || '').trim();

            if (!title) {
                showToast('Escribe el nombre de la copa o competición');
                document.getElementById('team-trophy-name')?.focus();
                return;
            }

            const currentRosterIds = (team.players || []).map(player => player?.id).filter(Boolean);

            let formEntries = [...document.querySelectorAll('#team-trophy-entries-editor .award-entry-editor-row')].map(row => {
                let oldWinnerIds = [];
                try {
                    oldWinnerIds = JSON.parse(row.dataset.teamTrophyWinnerPlayerIds || '[]');
                } catch (_) {}

                const existingId = row.dataset.teamTrophyEntryId || '';
                return {
                    id: existingId || makeId('teamtrophyrow'),
                    season: row.querySelector('[data-team-trophy-entry-season]')?.value?.trim() || '',
                    detail: row.querySelector('[data-team-trophy-entry-detail]')?.value?.trim() || '',
                    iconImg: row.dataset.teamTrophyEntryImage || row.querySelector('[data-team-trophy-entry-icon-url]')?.value?.trim() || '',
                    // Una fila NUEVA representa una copa recién agregada:
                    // la ganan los jugadores que están actualmente en la plantilla.
                    winnerPlayerIds: existingId
                        ? [...new Set((oldWinnerIds || []).filter(Boolean))]
                        : [...new Set(currentRosterIds)]
                };
            }).filter(entry => entry.season || entry.detail || entry.iconImg);

            // Siempre debe haber al menos una edición para que la copa pueda
            // propagarse correctamente a los jugadores.
            if (!formEntries.length) {
                formEntries = [{
                    id: makeId('teamtrophyrow'),
                    season: appState?.name || '',
                    detail: team.name || '',
                    iconImg: team.logo || '',
                    winnerPlayerIds: [...new Set(currentRosterIds)]
                }];
            }

            const trophies = getTeamTrophies(team);
            const editingIndex = trophies.findIndex(item => item.id === editingTeamTrophyId);
            const editing = editingIndex >= 0 ? trophies[editingIndex] : null;
            const titleKey = normalizeTeamTrophyTitleKey(title);

            // Si estamos creando una copa con el mismo nombre, acumulamos en una
            // sola categoría en vez de crear otra tarjeta.
            const duplicateIndex = editing
                ? -1
                : trophies.findIndex(item =>
                    normalizeTeamTrophyTitleKey(item.title) === titleKey
                );
            const duplicate = duplicateIndex >= 0 ? trophies[duplicateIndex] : null;

            let trophy;
            let mode = 'new';

            if (editing) {
                mode = 'edit';

                const oldEntriesById = new Map(
                    getTeamTrophyEntries(editing).map(entry => [entry.id, entry])
                );

                // Filas nuevas ganan los jugadores actuales; filas antiguas
                // conservan sus ganadores originales.
                formEntries = formEntries.map(entry => {
                    const old = oldEntriesById.get(entry.id);
                    return {
                        ...entry,
                        winnerPlayerIds: old
                            ? [...new Set((
                                (Array.isArray(old.winnerPlayerIds)
                                    ? old.winnerPlayerIds
                                    : (Array.isArray(editing.awardedPlayerIds)
                                        ? editing.awardedPlayerIds
                                        : currentRosterIds)
                                )
                            ).filter(Boolean))]
                            : [...new Set(currentRosterIds)]
                    };
                });

                trophy = {
                    ...editing,
                    title,
                    times: Math.max(requestedTimes, formEntries.length),
                    season: getTeamTrophyLatestSeason({ entries: formEntries }) || formEntries[0]?.season || '',
                    detail: formEntries[0]?.detail || '',
                    trophyImg: pendingTeamTrophyImageData || imageUrl || editing.trophyImg || '',
                    entries: formEntries,
                    sourceTrophyIds: [...new Set([
                        ...(editing.sourceTrophyIds || []),
                        editing.id
                    ].filter(Boolean))]
                };

                trophies[editingIndex] = trophy;
            } else if (duplicate) {
                mode = 'accumulate';

                const oldEntries = getTeamTrophyEntries(duplicate);
                const existingKeys = new Set(
                    oldEntries.map(entry =>
                        `${String(entry.season || '').trim().toLowerCase()}|${String(entry.detail || '').trim().toLowerCase()}`
                    )
                );

                const additions = formEntries.filter(entry => {
                    const key = `${String(entry.season || '').trim().toLowerCase()}|${String(entry.detail || '').trim().toLowerCase()}`;
                    return !existingKeys.has(key);
                });

                const mergedEntries = [...oldEntries, ...additions];
                const addedWins = Math.max(
                    requestedTimes,
                    additions.length || 1
                );

                trophy = {
                    ...duplicate,
                    title,
                    times: Math.max(
                        mergedEntries.length,
                        Math.max(1, parseInt(duplicate.times, 10) || 1) + addedWins
                    ),
                    season: getTeamTrophyLatestSeason({ entries: mergedEntries }) || duplicate.season || '',
                    detail: mergedEntries[0]?.detail || duplicate.detail || '',
                    trophyImg: pendingTeamTrophyImageData || imageUrl || duplicate.trophyImg || '',
                    entries: mergedEntries,
                    sourceTrophyIds: [...new Set([
                        ...(duplicate.sourceTrophyIds || []),
                        duplicate.id
                    ].filter(Boolean))]
                };

                trophies[duplicateIndex] = trophy;
            } else {
                trophy = {
                    id: makeId('teamtrophy'),
                    title,
                    times: Math.max(requestedTimes, formEntries.length),
                    season: getTeamTrophyLatestSeason({ entries: formEntries }) || formEntries[0]?.season || '',
                    detail: formEntries[0]?.detail || '',
                    trophyImg: pendingTeamTrophyImageData || imageUrl || '',
                    createdAt: new Date().toISOString(),
                    entries: formEntries,
                    sourceTrophyIds: []
                };

                trophies.push(trophy);
            }

            // Compatibilidad: unión de ganadores de todas las ediciones.
            trophy.awardedPlayerIds = [...new Set(
                getTeamTrophyEntries(trophy)
                    .flatMap(entry => entry.winnerPlayerIds || [])
                    .filter(Boolean)
            )];

            const synced = syncTeamTrophyToPlayers(team, trophy);

            await saveToSupabase();
            resetTeamTrophyForm();
            renderTeamTrophyManager();

            if (selectedClubTeamId === team.id && document.getElementById('tab-club')?.classList.contains('active')) {
                renderClubPage();
            }
            if (document.getElementById('tab-premios')?.classList.contains('active')) {
                renderAwards();
            }

            if (mode === 'accumulate') {
                showToast(`${title}: copa acumulada · ${trophy.times} títulos en total`);
            } else if (mode === 'edit') {
                showToast(`Trofeo actualizado · ${synced} jugadores sincronizados`);
            } else {
                showToast(`Trofeo añadido a ${team.name} y sincronizado con ${synced} jugador${synced === 1 ? '' : 'es'} de la plantilla`);
            }
        };

        window.deleteTeamTrophy = async function(trophyId) {
            if (!adminActionAllowed()) return;

            const team = appState?.teams?.find(t => t.id === currentTrophyTeamId);
            if (!team) return;

            const trophies = getTeamTrophies(team);
            const trophy = trophies.find(item => item.id === trophyId);
            if (!trophy) return;

            if (!confirm(`¿Eliminar “${trophy.title}” del historial de ${team.name}? También se eliminará la copia automática de los jugadores vinculados.`)) return;

            const key = getTeamTrophyKey(team);
            ensureTeamTrophyStore()[key] = trophies.filter(item => item.id !== trophyId);
            const removed = removeTeamTrophyFromPlayers(trophy);

            if (editingTeamTrophyId === trophyId) resetTeamTrophyForm();

            await saveToSupabase();
            renderTeamTrophyManager();

            if (selectedClubTeamId === team.id && document.getElementById('tab-club')?.classList.contains('active')) renderClubPage();
            if (document.getElementById('tab-premios')?.classList.contains('active')) renderAwards();

            showToast(`Trofeo eliminado · ${removed} premio${removed === 1 ? '' : 's'} de jugador actualizado${removed === 1 ? '' : 's'}`);
        };



        function normalizeClubMusicConfig(team) {
            const source = team?.clubMusic && typeof team.clubMusic === 'object' ? team.clubMusic : {};
            const start = Math.max(0, Number(source.start) || 0);
            const parsedEnd = Number(source.end);
            const end = Number.isFinite(parsedEnd) && parsedEnd > start ? parsedEnd : null;

            return {
                url: String(source.url || '').trim(),
                title: String(source.title || '').trim(),
                start,
                end,
                storagePath: String(source.storagePath || '').trim(),
                fileName: String(source.fileName || '').trim()
            };
        }

        function getSelectedClubTeam() {
            return appState?.teams?.find(team => team.id === selectedClubTeamId) || null;
        }

        function getClubMusicFragmentLabel(config) {
            const format = value => {
                const total = Math.max(0, Number(value) || 0);
                const mins = Math.floor(total / 60);
                const secs = (total % 60).toFixed(total % 1 ? 1 : 0).padStart(2, '0');
                return `${mins}:${secs}`;
            };
            if (!config?.url) return '';
            return config.end ? `${format(config.start)}–${format(config.end)}` : `desde ${format(config.start)}`;
        }

        function updateClubMusicControls(team = getSelectedClubTeam()) {
            const controls = document.getElementById('club-music-public-controls');
            const playBtn = document.getElementById('club-music-play-btn');
            const muteBtn = document.getElementById('club-music-mute-btn');
            const volume = document.getElementById('club-music-volume');
            const label = document.getElementById('club-music-track-label');
            if (!controls) return;

            const config = normalizeClubMusicConfig(team);
            const hasMusic = !!config.url;
            controls.classList.toggle('hidden', !hasMusic);

            if (!hasMusic) return;

            if (label) {
                const title = config.title || config.fileName || 'Música del equipo';
                label.textContent = `${title} · ${getClubMusicFragmentLabel(config)}`;
                label.title = label.textContent;
            }

            if (volume) {
                volume.value = String(Math.round(clubMusicAudio.volume * 100));
                volume.title = `Volumen: ${Math.round(clubMusicAudio.volume * 100)}%`;
            }

            if (muteBtn) {
                const icon = muteBtn.querySelector('i');
                if (icon) {
                    icon.className = clubMusicAudio.muted || clubMusicAudio.volume === 0
                        ? 'fa-solid fa-volume-xmark'
                        : clubMusicAudio.volume < 0.5
                            ? 'fa-solid fa-volume-low'
                            : 'fa-solid fa-volume-high';
                }
                muteBtn.title = clubMusicAudio.muted ? 'Activar sonido' : 'Silenciar música';
            }

            if (playBtn) {
                const icon = playBtn.querySelector('i');
                if (icon) icon.className = clubMusicAudio.paused ? 'fa-solid fa-play' : 'fa-solid fa-pause';
                playBtn.title = clubMusicAudio.paused ? 'Reproducir música' : 'Pausar música';
            }
        }

        function seekClubMusicToConfiguredStart(config) {
            if (!config?.url) return;
            const start = Math.max(0, Number(config.start) || 0);
            clubMusicPendingStart = start;

            const applySeek = () => {
                try {
                    const maxStart = Number.isFinite(clubMusicAudio.duration)
                        ? Math.min(start, Math.max(0, clubMusicAudio.duration - 0.05))
                        : start;
                    clubMusicAudio.currentTime = maxStart;
                } catch (_) {}
            };

            if (clubMusicAudio.readyState >= 1) applySeek();
            else clubMusicAudio.addEventListener('loadedmetadata', applySeek, { once: true });
        }

        async function tryPlayClubMusic() {
            if (!clubMusicCurrentUrl || clubMusicUserPaused) {
                updateClubMusicControls();
                return false;
            }

            try {
                await clubMusicAudio.play();
                updateClubMusicControls();
                return true;
            } catch (error) {
                // Los navegadores pueden bloquear autoplay hasta que haya una interacción.
                console.info('El navegador bloqueó el autoplay de música del equipo:', error?.message || error);
                updateClubMusicControls();
                return false;
            }
        }

        function syncClubMusicForSelectedTeam({ autoplay = false, restart = false } = {}) {
            const team = getSelectedClubTeam();
            const config = normalizeClubMusicConfig(team);

            if (!team || !config.url) {
                clubMusicAudio.pause();
                clubMusicAudio.removeAttribute('src');
                clubMusicAudio.load();
                clubMusicCurrentTeamId = team?.id || null;
                clubMusicCurrentUrl = '';
                updateClubMusicControls(team);
                return;
            }

            const sourceChanged = clubMusicCurrentTeamId !== team.id || clubMusicCurrentUrl !== config.url;
            if (sourceChanged) {
                clubMusicAudio.pause();
                clubMusicCurrentTeamId = team.id;
                clubMusicCurrentUrl = config.url;
                clubMusicAudio.src = config.url;
                clubMusicAudio.load();
                seekClubMusicToConfiguredStart(config);
            } else if (restart) {
                seekClubMusicToConfiguredStart(config);
            }

            updateClubMusicControls(team);

            if (autoplay && !clubMusicUserPaused) {
                tryPlayClubMusic();
            }
        }

        function stopClubMusicForLeavingPage() {
            clubMusicAudio.pause();
            updateClubMusicControls();
        }

        window.toggleClubMusicPlayback = function() {
            const team = getSelectedClubTeam();
            const config = normalizeClubMusicConfig(team);
            if (!config.url) return;

            if (clubMusicAudio.paused) {
                clubMusicUserPaused = false;
                if (!clubMusicCurrentUrl) syncClubMusicForSelectedTeam({ autoplay: false, restart: true });
                tryPlayClubMusic();
            } else {
                clubMusicUserPaused = true;
                clubMusicAudio.pause();
                updateClubMusicControls(team);
            }
        };

        window.toggleClubMusicMute = function() {
            // El espectador puede mutear durante su visita,
            // pero al volver a entrar la música arrancará con sonido.
            clubMusicAudio.muted = !clubMusicAudio.muted;
            updateClubMusicControls();
        };

        window.setClubMusicVolume = function(value) {
            const normalized = Math.min(1, Math.max(0, (Number(value) || 0) / 100));
            clubMusicAudio.volume = normalized;
            localStorage.setItem(CLUB_MUSIC_VOLUME_KEY, String(normalized));
            if (normalized > 0 && clubMusicAudio.muted) {
                clubMusicAudio.muted = false;
            }
            updateClubMusicControls();
        };

        clubMusicAudio.addEventListener('play', () => updateClubMusicControls());
        clubMusicAudio.addEventListener('pause', () => updateClubMusicControls());
        clubMusicAudio.addEventListener('volumechange', () => updateClubMusicControls());

        clubMusicAudio.addEventListener('timeupdate', () => {
            const team = getSelectedClubTeam();
            if (!team || team.id !== clubMusicCurrentTeamId) return;

            const config = normalizeClubMusicConfig(team);
            if (!config.url || !config.end) return;

            if (clubMusicAudio.currentTime >= config.end - 0.08) {
                try {
                    clubMusicAudio.currentTime = config.start;
                    if (!clubMusicUserPaused && document.getElementById('tab-club')?.classList.contains('active')) {
                        clubMusicAudio.play().catch(() => {});
                    }
                } catch (_) {}
            }
        });

        clubMusicAudio.addEventListener('ended', () => {
            const team = getSelectedClubTeam();
            const config = normalizeClubMusicConfig(team);
            if (!config.url || clubMusicUserPaused || !document.getElementById('tab-club')?.classList.contains('active')) return;

            try {
                clubMusicAudio.currentTime = config.start;
                clubMusicAudio.play().catch(() => {});
            } catch (_) {}
        });

        function cleanupClubMusicPreview() {
            if (clubMusicPreviewAudio) {
                clubMusicPreviewAudio.pause();
                clubMusicPreviewAudio.src = '';
                clubMusicPreviewAudio = null;
            }
            if (clubMusicPreviewObjectUrl) {
                URL.revokeObjectURL(clubMusicPreviewObjectUrl);
                clubMusicPreviewObjectUrl = null;
            }
        }

        window.stopClubMusicPreview = function() {
            cleanupClubMusicPreview();
        };

        window.openClubMusicManager = function() {
            if (!adminActionAllowed()) {
                showToast('Solo el administrador puede editar la música del equipo');
                return;
            }

            const team = getSelectedClubTeam();
            if (!team) {
                showToast('Selecciona un equipo primero');
                return;
            }

            const config = normalizeClubMusicConfig(team);
            clubMusicSelectedFile = null;
            cleanupClubMusicPreview();

            const modal = document.getElementById('club-music-modal');
            document.getElementById('club-music-modal-title').textContent = `Música: ${team.name}`;
            document.getElementById('club-music-title-input').value = config.title;
            document.getElementById('club-music-url-input').value = config.url;
            document.getElementById('club-music-start-input').value = String(config.start || 0);
            document.getElementById('club-music-end-input').value = config.end ?? '';
            document.getElementById('club-music-file-input').value = '';
            document.getElementById('club-music-file-name').textContent =
                config.fileName ? `Actual: ${config.fileName}` : 'Ningún archivo nuevo seleccionado';

            modal.classList.add('active');
        };

        window.closeClubMusicManager = function() {
            cleanupClubMusicPreview();
            clubMusicSelectedFile = null;
            document.getElementById('club-music-modal')?.classList.remove('active');
        };

        window.handleClubMusicFileSelect = function(input) {
            if (!adminActionAllowed()) return;

            const file = input?.files?.[0] || null;
            clubMusicSelectedFile = file;
            const label = document.getElementById('club-music-file-name');

            if (!file) {
                if (label) label.textContent = 'Ningún archivo nuevo seleccionado';
                return;
            }

            if (!file.type.startsWith('audio/') && !/\.(mp3|m4a|ogg|wav|aac|flac)$/i.test(file.name)) {
                clubMusicSelectedFile = null;
                input.value = '';
                if (label) label.textContent = 'El archivo seleccionado no parece ser audio';
                showToast('Selecciona un archivo de audio válido');
                return;
            }

            const maxBytes = 60 * 1024 * 1024;
            if (file.size > maxBytes) {
                clubMusicSelectedFile = null;
                input.value = '';
                if (label) label.textContent = 'Archivo demasiado grande';
                showToast('El audio debe pesar 60 MB o menos');
                return;
            }

            if (label) {
                const mb = (file.size / 1024 / 1024).toFixed(1);
                label.textContent = `${file.name} · ${mb} MB`;
            }
        };

        function getClubMusicEditorFragment() {
            const start = Math.max(0, Number(document.getElementById('club-music-start-input')?.value) || 0);
            const rawEnd = document.getElementById('club-music-end-input')?.value;
            const parsedEnd = rawEnd === '' ? null : Number(rawEnd);
            const end = Number.isFinite(parsedEnd) && parsedEnd > start ? parsedEnd : null;
            return { start, end };
        }

        window.previewClubMusicConfig = function() {
            cleanupClubMusicPreview();

            const urlInput = document.getElementById('club-music-url-input')?.value?.trim() || '';
            let previewUrl = urlInput;

            if (clubMusicSelectedFile) {
                clubMusicPreviewObjectUrl = URL.createObjectURL(clubMusicSelectedFile);
                previewUrl = clubMusicPreviewObjectUrl;
            }

            if (!previewUrl) {
                showToast('Pon una URL o selecciona un archivo de audio');
                return;
            }

            const { start, end } = getClubMusicEditorFragment();
            const rawEnd = document.getElementById('club-music-end-input')?.value;
            if (rawEnd !== '' && (!Number.isFinite(Number(rawEnd)) || Number(rawEnd) <= start)) {
                showToast('El segundo final debe ser mayor que el segundo inicial');
                return;
            }

            clubMusicPreviewAudio = new Audio(previewUrl);
            clubMusicPreviewAudio.volume = clubMusicAudio.volume;
            clubMusicPreviewAudio.muted = false;

            const begin = () => {
                try { clubMusicPreviewAudio.currentTime = start; } catch (_) {}
                clubMusicPreviewAudio.play().catch(() => showToast('No se pudo reproducir esta fuente de audio'));
            };

            clubMusicPreviewAudio.addEventListener('loadedmetadata', begin, { once: true });
            clubMusicPreviewAudio.addEventListener('timeupdate', () => {
                if (end && clubMusicPreviewAudio && clubMusicPreviewAudio.currentTime >= end) {
                    clubMusicPreviewAudio.pause();
                }
            });

            // Para blobs locales algunos navegadores ya están listos inmediatamente.
            if (clubMusicPreviewAudio.readyState >= 1) begin();
        };

        function safeClubMusicFileName(name) {
            return String(name || 'audio')
                .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
                .replace(/[^a-zA-Z0-9._-]+/g, '_')
                .replace(/^_+|_+$/g, '')
                .slice(0, 100) || 'audio';
        }

        async function uploadClubMusicFile(team, file) {
            if (!storage) throw new Error('Supabase Storage no está disponible');

            const clubKey = safeClubMusicFileName(team.clubKey || team.id || 'equipo');
            const filename = safeClubMusicFileName(file.name);
            const path = `club-music/${clubKey}/${Date.now()}_${filename}`;
            const objectRef = storageRef(storage, path);

            const snapshot = await uploadBytes(objectRef, file, {
                contentType: file.type || 'audio/mpeg',
                customMetadata: {
                    teamId: String(team.id || ''),
                    teamName: String(team.name || '')
                }
            });

            const url = await getDownloadURL(snapshot.ref);
            return { url, storagePath: path, fileName: file.name };
        }

        window.saveClubMusicConfig = async function() {
            if (!adminActionAllowed()) {
                showToast('Solo el administrador puede guardar música');
                return;
            }

            const team = getSelectedClubTeam();
            if (!team) return;

            const title = document.getElementById('club-music-title-input')?.value?.trim() || '';
            let url = document.getElementById('club-music-url-input')?.value?.trim() || '';
            const { start, end } = getClubMusicEditorFragment();
            const rawEnd = document.getElementById('club-music-end-input')?.value;
            if (rawEnd !== '' && (!Number.isFinite(Number(rawEnd)) || Number(rawEnd) <= start)) {
                showToast('El segundo final debe ser mayor que el segundo inicial');
                return;
            }

            const previous = normalizeClubMusicConfig(team);
            let storagePath = previous.storagePath;
            let fileName = previous.fileName;

            const saveBtn = document.getElementById('club-music-save-btn');
            if (saveBtn) {
                saveBtn.disabled = true;
                saveBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin mr-1"></i> Guardando...';
            }

            try {
                if (clubMusicSelectedFile) {
                    showToast('Subiendo audio...');
                    const uploaded = await uploadClubMusicFile(team, clubMusicSelectedFile);
                    url = uploaded.url;
                    storagePath = uploaded.storagePath;
                    fileName = uploaded.fileName;
                } else if (url && url !== previous.url) {
                    // Si se pega una URL externa, deja de asociarse el archivo anterior de Storage.
                    storagePath = '';
                    fileName = '';
                }

                if (!url) {
                    showToast('Pon una URL o selecciona un archivo de audio');
                    return;
                }

                team.clubMusic = {
                    url,
                    title,
                    start,
                    end,
                    storagePath,
                    fileName,
                    updatedAt: new Date().toISOString()
                };

                const saved = await saveToSupabase();
                if (!saved) {
                    throw new Error('No se pudo guardar la configuración en Supabase');
                }

                // Intentamos borrar el archivo anterior si fue reemplazado por otro upload.
                if (previous.storagePath && previous.storagePath !== storagePath && storage) {
                    deleteObject(storageRef(storage, previous.storagePath)).catch(() => {});
                }

                closeClubMusicManager();
                clubMusicUserPaused = false;
                renderClubPage();
                syncClubMusicForSelectedTeam({ autoplay: true, restart: true });
                showToast(`Música de ${team.name} guardada`);
            } catch (error) {
                console.error('Error guardando música del equipo:', error);
                const message = String(error?.code || error?.message || '');
                if (message.includes('storage/unauthorized') || message.includes('permission')) {
                    showToast('Supabase Storage rechazó la subida. Revisa las reglas de Storage.');
                } else {
                    showToast('No se pudo guardar/subir el audio. La opción por URL sigue disponible.');
                }
            } finally {
                if (saveBtn) {
                    saveBtn.disabled = false;
                    saveBtn.innerHTML = '<i class="fa-solid fa-floppy-disk mr-1"></i> Guardar música';
                }
            }
        };

        window.removeClubMusicConfig = async function() {
            if (!adminActionAllowed()) return;

            const team = getSelectedClubTeam();
            if (!team) return;
            const previous = normalizeClubMusicConfig(team);

            if (!previous.url) {
                closeClubMusicManager();
                return;
            }

            if (!confirm(`¿Quitar la música de "${team.name}"?`)) return;

            team.clubMusic = null;
            const saved = await saveToSupabase();
            if (!saved) {
                showToast('No se pudo guardar el cambio');
                return;
            }

            if (previous.storagePath && storage) {
                deleteObject(storageRef(storage, previous.storagePath)).catch(() => {});
            }

            cleanupClubMusicPreview();
            clubMusicAudio.pause();
            clubMusicAudio.removeAttribute('src');
            clubMusicAudio.load();
            clubMusicCurrentUrl = '';
            clubMusicCurrentTeamId = team.id;
            closeClubMusicManager();
            renderClubPage();
            updateClubMusicControls(team);
            showToast(`Música de ${team.name} eliminada`);
        };


        // --- PÁGINA / PERFIL DE EQUIPO ---
        function clubHasScore(value) {
            return value !== null && value !== undefined && value !== '';
        }

        function clubMatchPlayed(match) {
            return match && clubHasScore(match.homeGoals) && clubHasScore(match.awayGoals);
        }

        function getClubLeagueTeamMatches(teamId) {
            return (appState.matches || [])
                .filter(match => match.homeId === teamId || match.awayId === teamId)
                .map(match => ({
                    ...match,
                    phase: 'liga',
                    competitionLabel: 'Liga',
                    displayLabel: `Fecha ${match.round}`,
                    sortOrder: (Number(match.round) || 0) * 10
                }))
                .sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0) || String(a.id).localeCompare(String(b.id)));
        }

        function clubTeamParticipatedInBracket(teamId, bracket) {
            if (!teamId || !bracket) return false;
            return getBracketMatchEntries(bracket).some(({match}) =>
                match && (match.home === teamId || match.away === teamId)
            );
        }

        function getClubPlayedEliminationEditions(teamId) {
            return [...(appState.bracketEditions || [])]
                .filter(edition => clubTeamParticipatedInBracket(teamId, edition?.data))
                .sort((a, b) => new Date(a.createdAt || 0) - new Date(b.createdAt || 0));
        }

        function getClubEliminationTeamMatches(teamId, editionOrId = null) {
            const matches = [];

            let edition = null;
            if (editionOrId && typeof editionOrId === 'object') {
                edition = editionOrId;
            } else if (editionOrId) {
                edition = (appState.bracketEditions || []).find(item => item.id === editionOrId) || null;
            } else {
                edition = getActiveEliminationEdition();
            }

            const bracket = edition?.data || null;
            if (!bracket) return matches;

            const competitionLabel = edition?.name || 'Eliminatoria';
            const editionIndex = Math.max(
                0,
                (appState.bracketEditions || []).findIndex(item => item.id === edition?.id)
            );

            getBracketMatchEntries(bracket).forEach(({key, match, title, order, isTwoLegged}) => {
                if (!match || !match.home || !match.away) return;
                if (match.home !== teamId && match.away !== teamId) return;

                const pushLeg = (suffix, homeGoals, awayGoals, legIndex, mvpValue) => {
                    matches.push({
                        id: `${edition?.id || 'elim'}-${key}-${suffix || 'single'}`,
                        homeId: match.home,
                        awayId: match.away,
                        homeGoals,
                        awayGoals,
                        lineupHome: Array.isArray(match.lineupHome) ? match.lineupHome : [],
                        lineupAway: Array.isArray(match.lineupAway) ? match.lineupAway : [],
                        phase: `elim:${edition?.id || ''}`,
                        editionId: edition?.id || null,
                        competitionLabel,
                        displayLabel: suffix ? `${title} · ${suffix}` : title,
                        sortOrder: 1000 + editionIndex * 1000 + order * 10 + legIndex,
                        mvp: mvpValue || null
                    });
                };

                if (isTwoLegged) {
                    pushLeg('Ida', match.hScoreIda ?? null, match.aScoreIda ?? null, 1, match.mvpIda);
                    pushLeg('Vuelta', match.hScoreVuelta ?? null, match.aScoreVuelta ?? null, 2, match.mvpVuelta);
                } else {
                    pushLeg('', match.hScore ?? null, match.aScore ?? null, 1, match.mvp);
                }
            });

            return matches.sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0));
        }

        function getClubPhaseEdition(phase = clubPhaseFilter) {
            if (!phase || !String(phase).startsWith('elim:')) return null;
            const editionId = String(phase).slice(5);
            return (appState.bracketEditions || []).find(edition => edition.id === editionId) || null;
        }

        function getClubAvailablePhaseOptions(teamId) {
            const options = [{ value: 'todos', label: 'Todas las fases' }];

            // Liga aparece solo si el equipo tiene/tuvo partidos de la fase regular
            // en la división que está vinculada actualmente.
            const leagueMatches = getClubLeagueTeamMatches(teamId);
            if (leagueMatches.length > 0) {
                options.push({ value: 'liga', label: 'Fase Regular (Liga)' });
            }

            getClubPlayedEliminationEditions(teamId).forEach(edition => {
                options.push({
                    value: `elim:${edition.id}`,
                    label: `${edition.name || 'Eliminatoria'} (Eliminatorias)`
                });
            });

            return options;
        }

        function getClubTeamMatches(teamId, phase = clubPhaseFilter) {
            const list = [];

            if (phase === 'todos') {
                list.push(...getClubLeagueTeamMatches(teamId));
                getClubPlayedEliminationEditions(teamId).forEach(edition => {
                    list.push(...getClubEliminationTeamMatches(teamId, edition));
                });
            } else if (phase === 'liga') {
                list.push(...getClubLeagueTeamMatches(teamId));
            } else if (String(phase).startsWith('elim:')) {
                list.push(...getClubEliminationTeamMatches(teamId, String(phase).slice(5)));
            } else if (phase === 'eliminatoria') {
                // Compatibilidad con versiones antiguas.
                const activeEdition = getActiveEliminationEdition();
                if (activeEdition) list.push(...getClubEliminationTeamMatches(teamId, activeEdition));
            }

            return list.sort((a, b) =>
                (a.sortOrder || 0) - (b.sortOrder || 0) ||
                String(a.id).localeCompare(String(b.id))
            );
        }

        function calculateClubRecordFromMatches(teamId, matches) {
            const summary = { pj: 0, g: 0, e: 0, p: 0, gf: 0, gc: 0, dg: 0, pts: 0 };
            (matches || []).forEach(match => {
                if (!clubMatchPlayed(match)) return;
                const isHome = match.homeId === teamId;
                const gf = parseInt(isHome ? match.homeGoals : match.awayGoals, 10) || 0;
                const gc = parseInt(isHome ? match.awayGoals : match.homeGoals, 10) || 0;
                summary.pj += 1;
                summary.gf += gf;
                summary.gc += gc;
                if (gf > gc) {
                    summary.g += 1;
                    summary.pts += 3;
                } else if (gf < gc) {
                    summary.p += 1;
                } else {
                    summary.e += 1;
                    summary.pts += 1;
                }
            });
            summary.dg = summary.gf - summary.gc;
            return summary;
        }

        function getClubPhaseLabel(phase = clubPhaseFilter) {
            if (phase === 'liga') return 'Fase Regular (Liga)';

            const edition = getClubPhaseEdition(phase);
            if (edition) return `${edition.name || 'Eliminatoria'} (Eliminatorias)`;

            if (phase === 'eliminatoria') {
                return `${getActiveEliminationEdition()?.name || 'Eliminatoria'} (Eliminatorias)`;
            }

            return 'Todas las fases';
        }

        function getClubPhaseShortLabel(phase = clubPhaseFilter) {
            if (phase === 'liga') return 'Liga';

            const edition = getClubPhaseEdition(phase);
            if (edition) return edition.name || 'Eliminatoria';

            if (phase === 'eliminatoria') {
                return getActiveEliminationEdition()?.name || 'Eliminatoria';
            }

            return 'Todas las fases';
        }

        function getClubMatchResult(match, teamId) {
            if (!clubMatchPlayed(match)) return null;
            const isHome = match.homeId === teamId;
            const gf = parseInt(isHome ? match.homeGoals : match.awayGoals, 10) || 0;
            const ga = parseInt(isHome ? match.awayGoals : match.homeGoals, 10) || 0;
            return gf > ga ? 'G' : (gf < ga ? 'P' : 'E');
        }

        function getClubPlayerStats(teamId, phase = clubPhaseFilter) {
            const team = appState.teams.find(t => t.id === teamId);
            if (!team) return [];
            const stats = {};
            (team.players || []).forEach(player => {
                stats[player.id] = {
                    ...player,
                    apps: 0,
                    goals: 0,
                    assists: 0,
                    yellows: 0,
                    reds: 0,
                    ratingSum: 0,
                    ratingCount: 0,
                    mvpMatch: 0,
                    mvpMatchday: 0
                };
            });

            const processLineup = (lineup) => {
                if (!Array.isArray(lineup)) return;
                const seen = new Set();
                lineup.forEach(entry => {
                    if (!entry?.id || !stats[entry.id]) return;
                    const player = stats[entry.id];
                    const participated = (entry.pos && entry.pos !== '0') || (entry.minute !== undefined && entry.minute !== null && entry.minute !== '');
                    if (participated && !seen.has(entry.id)) {
                        player.apps += 1;
                        seen.add(entry.id);
                    }
                    player.goals += parseInt(entry.goals, 10) || 0;
                    player.assists += parseInt(entry.assists, 10) || 0;
                    player.yellows += parseInt(entry.yellows, 10) || 0;
                    player.reds += parseInt(entry.reds, 10) || 0;
                    const rating = parseFloat(entry.rating);
                    if (Number.isFinite(rating) && rating > 0) {
                        player.ratingSum += rating;
                        player.ratingCount += 1;
                    }
                });
            };

            if (phase === 'todos' || phase === 'liga') {
                (appState.matches || []).forEach(match => {
                    if (match.homeId === teamId) processLineup(match.lineupHome);
                    if (match.awayId === teamId) processLineup(match.lineupAway);
                    if (match.mvp && stats[match.mvp]) stats[match.mvp].mvpMatch += 1;
                });
                Object.values(appState.matchdayMvps || {}).forEach(playerId => {
                    if (playerId && stats[playerId]) stats[playerId].mvpMatchday += 1;
                });
            }

            const processEditionStats = (edition) => {
                const bracket = edition?.data;
                if (!bracket || !clubTeamParticipatedInBracket(teamId, bracket)) return;

                getBracketMatchEntries(bracket).forEach(({match, isTwoLegged}) => {
                    if (!match || (match.home !== teamId && match.away !== teamId)) return;

                    if (match.home === teamId) processLineup(match.lineupHome);
                    if (match.away === teamId) processLineup(match.lineupAway);

                    if (isTwoLegged) {
                        if (match.mvpIda && stats[match.mvpIda]) stats[match.mvpIda].mvpMatch += 1;
                        if (match.mvpVuelta && stats[match.mvpVuelta]) stats[match.mvpVuelta].mvpMatch += 1;
                    } else if (match.mvp && stats[match.mvp]) {
                        stats[match.mvp].mvpMatch += 1;
                    }
                });

                if (bracket.tournamentMvp && stats[bracket.tournamentMvp]) {
                    stats[bracket.tournamentMvp].mvpMatchday += 1;
                }
            };

            if (phase === 'todos') {
                getClubPlayedEliminationEditions(teamId).forEach(processEditionStats);
            } else if (String(phase).startsWith('elim:')) {
                processEditionStats(getClubPhaseEdition(phase));
            } else if (phase === 'eliminatoria') {
                // Compatibilidad con datos/estado antiguo.
                processEditionStats(getActiveEliminationEdition());
            }

            return Object.values(stats).map(player => ({
                ...player,
                avgRating: player.ratingCount ? player.ratingSum / player.ratingCount : 0
            }));
        }

        function clubTeamDisplay(teamId) {
            const team = appState.teams.find(t => t.id === teamId);
            return team || { id: teamId || '', name: 'Equipo', logo: 'https://placehold.co/64x64/ccc/fff?text=?', players: [] };
        }

        function renderClubMiniMatch(match, teamId, emptyLabel) {
            if (!match) {
                return `<div class="club-match-preview flex flex-col items-center justify-center text-center text-slate-400">
                    <i class="fa-regular fa-calendar-xmark text-lg mb-1"></i>
                    <div class="text-[11px] font-semibold">${emptyLabel}</div>
                </div>`;
            }
            const home = clubTeamDisplay(match.homeId);
            const away = clubTeamDisplay(match.awayId);
            const played = clubMatchPlayed(match);
            const score = played ? `${match.homeGoals} - ${match.awayGoals}` : 'VS';
            const result = getClubMatchResult(match, teamId);
            const resultLabel = result ? `<span class="club-result-pill ${result === 'G' ? 'club-result-win' : result === 'E' ? 'club-result-draw' : 'club-result-loss'}">${result}</span>` : '';
            return `<div class="club-match-preview">
                <div class="flex items-center justify-between gap-2 mb-2">
                    <div class="text-[9px] uppercase tracking-wider text-slate-500 font-bold">${match.competitionLabel || 'Liga'} · ${match.displayLabel || `Fecha ${match.round}`}</div>
                    ${resultLabel}
                </div>
                <div class="flex items-center justify-between gap-2 text-[11px]">
                    <div class="flex items-center gap-2 min-w-0 flex-1"><img src="${home.logo}" class="club-match-team-logo" onerror="this.src='https://placehold.co/25x25/ccc/fff?text=?'"><span class="truncate ${home.id === teamId ? 'font-bold text-white' : 'text-slate-300'}">${home.name}</span></div>
                    <div class="font-black text-sm text-white px-1">${score}</div>
                    <div class="flex items-center justify-end gap-2 min-w-0 flex-1"><span class="truncate text-right ${away.id === teamId ? 'font-bold text-white' : 'text-slate-300'}">${away.name}</span><img src="${away.logo}" class="club-match-team-logo" onerror="this.src='https://placehold.co/25x25/ccc/fff?text=?'"></div>
                </div>
            </div>`;
        }

        function renderClubFixtureRow(match, teamId) {
            const home = clubTeamDisplay(match.homeId);
            const away = clubTeamDisplay(match.awayId);
            const played = clubMatchPlayed(match);
            const result = getClubMatchResult(match, teamId);
            const pillClass = !result ? 'club-result-pending' : (result === 'G' ? 'club-result-win' : result === 'E' ? 'club-result-draw' : 'club-result-loss');
            return `<div class="club-fixture-row">
                <div class="text-slate-500 font-semibold">${match.displayLabel || `Fecha ${match.round}`}</div>
                <div class="flex items-center justify-end gap-2 min-w-0"><span class="truncate text-right ${home.id === teamId ? 'club-fixture-team-current' : 'club-fixture-team-other'}">${home.name}</span><img src="${home.logo}" class="w-6 h-6 object-contain rounded-full bg-white border border-slate-200" onerror="this.src='https://placehold.co/24x24/ccc/fff?text=?'"></div>
                <div class="club-fixture-score font-black text-center">${played ? `${match.homeGoals} - ${match.awayGoals}` : 'vs'}</div>
                <div class="flex items-center gap-2 min-w-0"><img src="${away.logo}" class="w-6 h-6 object-contain rounded-full bg-white border border-slate-200" onerror="this.src='https://placehold.co/24x24/ccc/fff?text=?'"><span class="truncate ${away.id === teamId ? 'club-fixture-team-current' : 'club-fixture-team-other'}">${away.name}</span></div>
                <div class="text-center"><span class="club-result-pill ${pillClass}">${result || '·'}</span></div>
            </div>`;
        }

        function clubEmptyState(icon, title, detail = '') {
            return `<div class="p-9 text-center text-slate-400">
                <i class="fa-solid ${icon} text-3xl mb-2 opacity-50"></i>
                <div class="font-bold text-slate-500 dark:text-slate-300">${title}</div>
                ${detail ? `<div class="text-xs mt-1">${detail}</div>` : ''}
            </div>`;
        }

        function renderClubSummary(team, standing, teamMatches, playerStats) {
            const played = teamMatches.filter(clubMatchPlayed);
            const pending = teamMatches.filter(match => !clubMatchPlayed(match));
            const recent = played.slice(-5).reverse();
            const upcoming = pending.slice(0, 3);
            const cleanSheets = played.filter(match => {
                const isHome = match.homeId === team.id;
                const conceded = parseInt(isHome ? match.awayGoals : match.homeGoals, 10) || 0;
                return conceded === 0;
            }).length;
            const winRate = standing?.pj ? Math.round((standing.g / standing.pj) * 100) : 0;
            const goalsPerGame = standing?.pj ? (standing.gf / standing.pj).toFixed(2) : '0.00';
            const scorer = [...playerStats].sort((a, b) => b.goals - a.goals || b.assists - a.assists)[0];
            const assister = [...playerStats].sort((a, b) => b.assists - a.assists || b.goals - a.goals)[0];
            const rated = [...playerStats].filter(p => p.ratingCount > 0).sort((a, b) => b.avgRating - a.avgRating)[0];

            const leaderCard = (icon, title, player, value, unit = '') => `
                <div class="club-player-card">
                    <div class="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 shrink-0"><i class="fa-solid ${icon}"></i></div>
                    <img src="${player?.img || 'https://placehold.co/48x48/e2e8f0/64748b?text=?'}" class="club-player-avatar" onerror="this.src='https://placehold.co/48x48/e2e8f0/64748b?text=?'">
                    <div class="min-w-0 flex-1"><div class="text-[10px] uppercase tracking-wider font-bold text-slate-400">${title}</div><div class="font-bold club-player-name truncate">${player?.name || 'Sin datos'}</div></div>
                    <div class="font-black text-lg text-indigo-600">${value ?? 0}${unit}</div>
                </div>`;

            return `
                <div class="grid grid-cols-1 xl:grid-cols-[1.3fr_.9fr] gap-4">
                    <div class="space-y-4">
                        <div class="club-section-card">
                            <div class="club-section-title"><span><i class="fa-solid fa-clock-rotate-left mr-2 text-indigo-500"></i>Forma reciente</span><span class="text-[10px] text-slate-400">Últimos ${recent.length || 0} partidos</span></div>
                            ${recent.length ? recent.map(match => renderClubFixtureRow(match, team.id)).join('') : clubEmptyState('fa-calendar-minus', 'Todavía no hay resultados')}
                        </div>
                        <div class="club-section-card">
                            <div class="club-section-title"><span><i class="fa-solid fa-calendar-days mr-2 text-emerald-500"></i>Próximos partidos</span><span class="text-[10px] text-slate-400">Liga</span></div>
                            ${upcoming.length ? upcoming.map(match => renderClubFixtureRow(match, team.id)).join('') : clubEmptyState('fa-calendar-check', 'No quedan partidos pendientes')}
                        </div>
                    </div>
                    <div class="space-y-4">
                        <div class="club-section-card p-4">
                            <div class="font-black text-sm text-slate-700 dark:text-slate-100 mb-3">Rendimiento</div>
                            <div class="grid grid-cols-2 gap-3">
                                <div class="rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 p-3"><div class="text-[10px] uppercase font-bold text-slate-400">% victorias</div><div class="text-2xl font-black text-emerald-600">${winRate}%</div></div>
                                <div class="rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 p-3"><div class="text-[10px] uppercase font-bold text-slate-400">Goles / partido</div><div class="text-2xl font-black text-indigo-600">${goalsPerGame}</div></div>
                                <div class="rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 p-3"><div class="text-[10px] uppercase font-bold text-slate-400">Porterías a cero</div><div class="text-2xl font-black text-sky-600">${cleanSheets}</div></div>
                                <div class="rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 p-3"><div class="text-[10px] uppercase font-bold text-slate-400">Jugadores</div><div class="text-2xl font-black text-slate-700 dark:text-white">${(team.players || []).length}</div></div>
                            </div>
                            <div class="mt-4">
                                <div class="text-[10px] uppercase font-bold text-slate-400 mb-2">Últimos resultados</div>
                                <div class="flex flex-wrap gap-2">${recent.length ? recent.slice().reverse().map(match => {
                                    const result = getClubMatchResult(match, team.id);
                                    return `<span class="club-form-badge ${result === 'G' ? 'club-form-w' : result === 'E' ? 'club-form-d' : 'club-form-l'}">${result}</span>`;
                                }).join('') : '<span class="text-xs text-slate-400">Sin partidos jugados</span>'}</div>
                            </div>
                        </div>
                        <div class="space-y-2">
                            ${leaderCard('fa-futbol', 'Goleador', scorer, scorer?.goals || 0)}
                            ${leaderCard('fa-handshake-angle', 'Asistidor', assister, assister?.assists || 0)}
                            ${leaderCard('fa-star', 'Mejor valoración', rated, rated ? rated.avgRating.toFixed(2) : '0.00')}
                        </div>
                    </div>
                </div>`;
        }

        function renderClubMatches(team, teamMatches) {
            return `<div class="club-section-card">
                <div class="club-section-title"><span><i class="fa-solid fa-calendar-days mr-2 text-indigo-500"></i>Todos los partidos de ${team.name}</span><span class="text-[10px] text-slate-400">${getClubPhaseShortLabel()} · ${teamMatches.length} partidos</span></div>
                ${teamMatches.length ? teamMatches.map(match => renderClubFixtureRow(match, team.id)).join('') : clubEmptyState('fa-calendar-xmark', `Este equipo no tiene partidos en ${getClubPhaseShortLabel().toLowerCase()}`)}
            </div>`;
        }

        function renderClubPlayers(team, playerStats) {
            if (!(team.players || []).length) return `<div class="club-section-card">${clubEmptyState('fa-users-slash', 'La plantilla está vacía', 'Puedes agregar jugadores desde Equipos → Editar Plantilla.')}</div>`;
            const ordered = [...playerStats].sort((a, b) => (parseInt(a.num, 10) || 999) - (parseInt(b.num, 10) || 999) || a.name.localeCompare(b.name, 'es'));
            return `<div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
                ${ordered.map(player => `<div class="club-player-card">
                    <img src="${player.img || 'https://placehold.co/96x96/e2e8f0/64748b?text=Jugador'}" referrerpolicy="no-referrer" decoding="async" class="club-player-avatar" onerror="this.onerror=null;this.src='https://placehold.co/96x96/e2e8f0/64748b?text=Jugador'">
                    <div class="min-w-0 flex-1"><div class="flex items-center gap-2"><span class="text-xs font-black text-indigo-600">#${player.num || '—'}</span><span class="font-bold club-player-name truncate">${player.name}</span></div><div class="text-[11px] text-slate-400 mt-1">${player.apps} PJ · ${player.goals} G · ${player.assists} A</div></div>
                    ${player.avgRating > 0 ? `<span class="text-xs font-black bg-sky-100 text-sky-700 px-2 py-1 rounded-lg">${player.avgRating.toFixed(1)}</span>` : ''}
                </div>`).join('')}
            </div>`;
        }

        function renderClubStats(team, playerStats) {
            if (!playerStats.length) return `<div class="club-section-card">${clubEmptyState('fa-chart-simple', 'No hay jugadores para mostrar estadísticas')}</div>`;
            const ordered = [...playerStats].sort((a, b) => b.goals - a.goals || b.assists - a.assists || b.avgRating - a.avgRating || a.name.localeCompare(b.name, 'es'));
            return `<div class="club-section-card overflow-x-auto">
                <div class="club-section-title"><span><i class="fa-solid fa-chart-line mr-2 text-indigo-500"></i>Estadísticas de jugadores</span><span class="text-[10px] text-slate-400">${getClubPhaseShortLabel()}</span></div>
                <table class="club-stat-table min-w-[720px]">
                    <thead><tr><th>Jugador</th><th>PJ</th><th>Goles</th><th>Asist.</th><th>TA</th><th>TR</th><th>Nota</th><th>MVP</th></tr></thead>
                    <tbody>${ordered.map(player => `<tr>
                        <td><div class="flex items-center gap-2"><img src="${player.img || 'https://placehold.co/40x40/e2e8f0/64748b?text=?'}" referrerpolicy="no-referrer" decoding="async" class="w-8 h-8 rounded-full object-cover bg-slate-100 border" onerror="this.onerror=null;this.src='https://placehold.co/40x40/e2e8f0/64748b?text=?'"><div><div>${player.name}</div><div class="text-[9px] text-slate-400 font-normal">#${player.num || '—'}</div></div></div></td>
                        <td>${player.apps}</td><td class="font-bold text-emerald-600">${player.goals}</td><td class="font-bold text-blue-600">${player.assists}</td><td>${player.yellows}</td><td>${player.reds}</td><td>${player.avgRating ? player.avgRating.toFixed(2) : '—'}</td><td>${player.mvpMatch + player.mvpMatchday}</td>
                    </tr>`).join('')}</tbody>
                </table>
            </div>`;
        }

        function renderClubTransfers(team) {
            const allTransfers = [...(appState.transfers || [])]
                .filter(transfer => transfer && (transfer.fromTeamId === team.id || transfer.toTeamId === team.id))
                .sort((a, b) => new Date(b.announcedAt || b.createdAt || 0) - new Date(a.announcedAt || a.createdAt || 0));

            const incoming = allTransfers.filter(transfer => transfer.toTeamId === team.id);
            const outgoing = allTransfers.filter(transfer => transfer.fromTeamId === team.id);

            const getCounterpart = (transfer, isIncoming) => {
                const otherId = isIncoming ? transfer.fromTeamId : transfer.toTeamId;
                if (otherId === '__free_agent__') {
                    return { name: 'Agente libre', logo: transferPlaceholder(48, 'AL') };
                }
                const otherTeam = (appState.teams || []).find(t => t.id === otherId);
                return otherTeam || {
                    name: isIncoming ? 'Club de origen' : 'Club de destino',
                    logo: transferPlaceholder(48, '?')
                };
            };

            const formatDate = value => {
                if (!value) return 'Fecha no indicada';
                const date = new Date(value);
                if (!Number.isFinite(date.getTime())) return 'Fecha no indicada';
                try {
                    return date.toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric' });
                } catch {
                    return date.toLocaleDateString();
                }
            };

            const renderTransfer = (transfer, isIncoming) => {
                const counterpart = getCounterpart(transfer, isIncoming);
                const playerName = transfer.playerName || 'Jugador';
                const playerImg = getKnownTransferPlayerImage(transfer) || transferPlaceholder(96, playerName.slice(0, 2).toUpperCase());
                const counterpartLogo = counterpart.logo || transferPlaceholder(48, counterpart.name.slice(0, 2).toUpperCase());
                const movementText = isIncoming ? `Llega desde ${counterpart.name}` : `Sale hacia ${counterpart.name}`;
                const typeLabel = isIncoming ? 'Compra / Alta' : 'Venta / Salida';
                const typeClass = isIncoming ? 'in' : 'out';
                const typeIcon = isIncoming ? 'fa-arrow-down' : 'fa-arrow-up';
                const feeText = transfer.fee ? String(transfer.fee) : 'Sin monto';
                return `<div class="club-transfer-item">
                    <img src="${escapeTransferText(playerImg)}" referrerpolicy="no-referrer" loading="lazy" decoding="async" class="club-transfer-player-img" alt="${escapeTransferText(playerName)}" onerror="this.onerror=null;this.src='https://placehold.co/96x96/e2e8f0/64748b?text=?'">
                    <div class="min-w-0">
                        <div class="club-transfer-name">${escapeTransferText(playerName)}</div>
                        <div class="club-transfer-counterpart">
                            <img src="${escapeTransferText(counterpartLogo)}" alt="" onerror="this.src='https://placehold.co/48x48/e2e8f0/64748b?text=?'">
                            <span class="truncate">${escapeTransferText(movementText)}</span>
                        </div>
                    </div>
                    <div class="club-transfer-meta">
                        <span class="club-transfer-type ${typeClass}"><i class="fa-solid ${typeIcon}"></i>${typeLabel}</span>
                        <div class="club-transfer-fee">${escapeTransferText(feeText)}</div>
                        <div class="club-transfer-date">${escapeTransferText(formatDate(transfer.announcedAt || transfer.createdAt))}</div>
                    </div>
                </div>`;
            };

            if (!allTransfers.length) {
                return `<div class="club-section-card">${clubEmptyState('fa-right-left', 'Todavía no hay transferencias de este club', 'Los movimientos que registres en Traspasos aparecerán automáticamente aquí.')}</div>`;
            }

            return `<div>
                <div class="club-transfer-summary">
                    <div class="club-transfer-summary-card"><div class="club-transfer-summary-label">Movimientos</div><div class="club-transfer-summary-value">${allTransfers.length}</div></div>
                    <div class="club-transfer-summary-card"><div class="club-transfer-summary-label">Compras / Altas</div><div class="club-transfer-summary-value incoming">${incoming.length}</div></div>
                    <div class="club-transfer-summary-card"><div class="club-transfer-summary-label">Ventas / Salidas</div><div class="club-transfer-summary-value outgoing">${outgoing.length}</div></div>
                </div>
                <div class="grid grid-cols-1 xl:grid-cols-2 gap-4">
                    <div class="club-section-card">
                        <div class="club-section-title"><span><i class="fa-solid fa-cart-shopping mr-2 text-emerald-500"></i>Compras / Altas</span><span class="text-[10px] text-slate-400">${incoming.length} movimientos</span></div>
                        ${incoming.length ? incoming.map(transfer => renderTransfer(transfer, true)).join('') : clubEmptyState('fa-cart-shopping', 'Sin compras o altas registradas')}
                    </div>
                    <div class="club-section-card">
                        <div class="club-section-title"><span><i class="fa-solid fa-money-bill-transfer mr-2 text-red-500"></i>Ventas / Salidas</span><span class="text-[10px] text-slate-400">${outgoing.length} movimientos</span></div>
                        ${outgoing.length ? outgoing.map(transfer => renderTransfer(transfer, false)).join('') : clubEmptyState('fa-arrow-right-from-bracket', 'Sin ventas o salidas registradas')}
                    </div>
                </div>
            </div>`;
        }

        function renderClubTrophies(team) {
            const trophies = [...getTeamTrophies(team)].sort((a, b) => {
                const sa = getTeamTrophyLatestSeason(a);
                const sb = getTeamTrophyLatestSeason(b);
                return String(sb).localeCompare(String(sa), 'es', { numeric: true }) ||
                    new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
            });

            if (!trophies.length) {
                return `<div class="club-section-card">${clubEmptyState('fa-trophy', 'Este club todavía no tiene copas registradas', 'Añádelas desde Equipos → Trofeos y aparecerán aquí automáticamente.')}</div>`;
            }

            const competitions = new Set(
                trophies.map(t => normalizeTeamTrophyTitleKey(t.title)).filter(Boolean)
            );
            const totalWins = getTeamTrophyTotalWins(trophies);
            const latestTrophy = trophies[0];
            const latestSeason = getTeamTrophyLatestSeason(latestTrophy);

            const trophyCard = trophy => {
                const visual = trophy.trophyImg
                    ? `<img src="${escapeTeamTrophyText(trophy.trophyImg)}" class="club-trophy-image" alt="${escapeTeamTrophyText(trophy.title)}" referrerpolicy="no-referrer" onerror="this.outerHTML='<i class=&quot;fa-solid fa-trophy club-trophy-fallback&quot;></i>'">`
                    : `<i class="fa-solid fa-trophy club-trophy-fallback"></i>`;

                const times = Math.max(1, parseInt(trophy.times, 10) || 1);
                const entries = [...getTeamTrophyEntries(trophy)].sort((a, b) =>
                    String(b.season || '').localeCompare(String(a.season || ''), 'es', { numeric: true })
                );
                const seasons = entries.map(entry => entry.season).filter(Boolean);

                return `<div class="club-trophy-card club-trophy-card-accumulated">
                    <div class="club-trophy-image-wrap">${visual}</div>
                    <div class="min-w-0 relative z-[1] flex-1">
                        <div class="club-trophy-season">
                            <i class="fa-solid fa-trophy"></i>
                            <strong>${times}X</strong>
                        </div>
                        <div class="club-trophy-title">${escapeTeamTrophyText(trophy.title)}</div>
                        <div class="club-trophy-seasons-list">
                            ${seasons.length
                                ? seasons.map(season => `<span>${escapeTeamTrophyText(season)}</span>`).join('')
                                : '<span>Sin temporadas indicadas</span>'}
                        </div>
                    </div>
                </div>`;
            };

            return `<div>
                <div class="club-trophy-summary">
                    <div class="club-trophy-summary-card"><div class="club-trophy-summary-label">Copas ganadas</div><div class="club-trophy-summary-value text-amber-500">${totalWins}</div></div>
                    <div class="club-trophy-summary-card"><div class="club-trophy-summary-label">Competiciones</div><div class="club-trophy-summary-value">${competitions.size}</div></div>
                    <div class="club-trophy-summary-card"><div class="club-trophy-summary-label">Última copa</div><div class="club-trophy-summary-value text-[16px] leading-tight mt-1">${escapeTeamTrophyText(latestSeason || latestTrophy?.title || '—')}</div></div>
                </div>
                <div class="club-section-card mb-3">
                    <div class="club-section-title">
                        <span><i class="fa-solid fa-trophy mr-2 text-amber-500"></i>Historial de copas ganadas</span>
                        <span class="text-[10px] text-slate-400">${totalWins} ${totalWins === 1 ? 'título' : 'títulos'} · ${competitions.size} competiciones</span>
                    </div>
                    <div class="p-3 md:p-4">
                        <div class="club-trophy-grid">${trophies.map(trophyCard).join('')}</div>
                    </div>
                </div>
            </div>`;
        }

        window.changeClubTeam = function(teamId) {
            if (!appState || !Array.isArray(appState.teams)) return;

            const requestedTeam = appState.teams.find(team => team.id === teamId);
            if (!requestedTeam) {
                // Si el selector entrega un valor inválido, restaurar el equipo actual
                // sin romper la página.
                renderClubPage();
                return;
            }

            selectedClubTeamId = requestedTeam.id;
            clubSubtab = 'resumen';

            // Cada club puede haber jugado competiciones distintas.
            // Si el filtro actual no existe para el nuevo equipo, volver a Todas.
            const validPhases = new Set(
                getClubAvailablePhaseOptions(selectedClubTeamId).map(option => option.value)
            );
            if (!validPhases.has(clubPhaseFilter)) {
                clubPhaseFilter = 'todos';
            }

            // Cambiar de club también cambia su música, pero no toca Supabase
            // ni vuelve a renderizar toda la aplicación.
            clubMusicUserPaused = false;
            clubMusicAudio.muted = false;

            renderClubPage();
            syncClubMusicForSelectedTeam({ autoplay: true, restart: true });
        };

        window.switchClubSubtab = function(tabName) {
            if (!['resumen', 'partidos', 'jugadores', 'estadisticas', 'transferencias', 'copas'].includes(tabName)) return;
            clubSubtab = tabName;
            renderClubPage();
        };

        window.switchClubPhase = function(phase) {
            if (!selectedClubTeamId) return;

            const validOptions = new Set(
                getClubAvailablePhaseOptions(selectedClubTeamId).map(option => option.value)
            );

            // Compatibilidad con estados guardados de versiones antiguas.
            if (phase === 'eliminatoria') {
                const activeEdition = getActiveEliminationEdition();
                phase = activeEdition ? `elim:${activeEdition.id}` : 'todos';
            }

            if (!validOptions.has(phase)) {
                phase = 'todos';
            }

            clubPhaseFilter = phase;
            renderClubPage();
        };

        window.openClubPage = function(teamId) {
            if (teamId && appState?.teams?.some(team => team.id === teamId)) {
                selectedClubTeamId = teamId;
            } else if (!selectedClubTeamId || !appState?.teams?.some(team => team.id === selectedClubTeamId)) {
                selectedClubTeamId = appState?.teams?.[0]?.id || null;
            }

            clubSubtab = 'resumen';

            const validPhases = new Set(
                getClubAvailablePhaseOptions(selectedClubTeamId).map(option => option.value)
            );
            if (!validPhases.has(clubPhaseFilter)) {
                clubPhaseFilter = 'todos';
            }

            clubMusicUserPaused = false;
            clubMusicAudio.muted = false;

            switchTab('club');
            renderClubPage();
            syncClubMusicForSelectedTeam({ autoplay: true, restart: true });
        };

        function renderClubPage() {
            const root = document.getElementById('club-page-root');
            const teamSelect = document.getElementById('club-team-select');
            const seasonSelect = document.getElementById('club-season-select');
            if (!root || !teamSelect || !seasonSelect || !appState) return;

            if (rootState?.leagues) {
                const leagues = [...rootState.leagues].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
                seasonSelect.innerHTML = leagues.map(league => `<option value="${league.id}" ${league.id === appState.id ? 'selected' : ''}>${league.name}</option>`).join('');
            }

            if (!appState.teams.length) {
                selectedClubTeamId = null;
                teamSelect.innerHTML = '<option value="">Sin equipos</option>';
                root.innerHTML = `<div class="club-page-shell"><div class="club-page-body">${clubEmptyState('fa-shield-halved', 'Todavía no hay equipos en esta temporada', 'Agrega un equipo desde el apartado Equipos.')}</div></div>`;
                return;
            }

            if (!selectedClubTeamId || !appState.teams.some(t => t.id === selectedClubTeamId)) {
                selectedClubTeamId = appState.teams[0].id;
            }
            teamSelect.innerHTML = appState.teams.map(team => `<option value="${team.id}" ${team.id === selectedClubTeamId ? 'selected' : ''}>${team.name}</option>`).join('');

            const team = appState.teams.find(t => t.id === selectedClubTeamId) || appState.teams[0];

            const clubPhaseOptions = getClubAvailablePhaseOptions(team.id);
            const validClubPhases = new Set(clubPhaseOptions.map(option => option.value));

            // Si al cambiar de equipo/temporada la competición seleccionada ya no
            // corresponde a ese club, volvemos a "Todas las fases".
            if (clubPhaseFilter === 'eliminatoria') {
                const activeEdition = getActiveEliminationEdition();
                clubPhaseFilter = activeEdition ? `elim:${activeEdition.id}` : 'todos';
            }
            if (!validClubPhases.has(clubPhaseFilter)) {
                clubPhaseFilter = 'todos';
            }

            const standings = calculateStandings();
            const leagueStandingIndex = standings.findIndex(t => t.id === team.id);
            const leagueStanding = leagueStandingIndex >= 0 ? standings[leagueStandingIndex] : { pj: 0, g: 0, e: 0, p: 0, gf: 0, gc: 0, dg: 0, pts: 0 };
            const teamMatches = getClubTeamMatches(team.id, clubPhaseFilter);
            const standing = clubPhaseFilter === 'liga' ? leagueStanding : calculateClubRecordFromMatches(team.id, teamMatches);
            const played = teamMatches.filter(clubMatchPlayed);
            const pending = teamMatches.filter(match => !clubMatchPlayed(match));
            const previousMatch = played.length ? played[played.length - 1] : null;
            const nextMatch = pending.length ? pending[0] : null;
            const playerStats = getClubPlayerStats(team.id, clubPhaseFilter);
            const phaseTitle = getClubPhaseLabel(clubPhaseFilter);
            const phaseShort = getClubPhaseShortLabel(clubPhaseFilter);
            const nav = [
                ['resumen', 'fa-chart-pie', 'Resumen'],
                ['partidos', 'fa-calendar-days', 'Partidos'],
                ['jugadores', 'fa-users', 'Jugadores'],
                ['estadisticas', 'fa-chart-column', 'Estadísticas'],
                ['transferencias', 'fa-right-left', 'Transferencias'],
                ['copas', 'fa-trophy', 'Copas']
            ];

            let bodyHtml = '';
            if (clubSubtab === 'partidos') bodyHtml = renderClubMatches(team, teamMatches);
            else if (clubSubtab === 'jugadores') bodyHtml = renderClubPlayers(team, playerStats);
            else if (clubSubtab === 'estadisticas') bodyHtml = renderClubStats(team, playerStats);
            else if (clubSubtab === 'transferencias') bodyHtml = renderClubTransfers(team);
            else if (clubSubtab === 'copas') bodyHtml = renderClubTrophies(team);
            else bodyHtml = renderClubSummary(team, standing, teamMatches, playerStats);

            root.innerHTML = `<div class="club-page-shell">
                <div class="club-page-hero">
                    <div class="grid grid-cols-1 xl:grid-cols-[1fr_430px] gap-5 items-center">
                        <div class="flex items-center gap-4 min-w-0">
                            <img src="${team.logo}" class="club-team-crest" alt="${team.name}" onerror="this.src='https://placehold.co/92x92/ffffff/64748b?text=?'">
                            <div class="min-w-0">
                                <div class="flex items-center flex-wrap gap-2 mb-1"><h3 class="text-2xl md:text-3xl font-black truncate">${team.name}</h3>${String(clubPhaseFilter).startsWith('elim:') ? `<span class="text-[10px] font-black uppercase tracking-wider bg-violet-500/20 text-violet-200 border border-violet-400/30 px-2 py-1 rounded-full">${phaseShort}</span>` : (leagueStandingIndex >= 0 ? `<span class="text-[10px] font-black uppercase tracking-wider bg-indigo-500/20 text-indigo-200 border border-indigo-400/30 px-2 py-1 rounded-full">${leagueStandingIndex + 1}.º en Liga</span>` : '')}</div>
                                <div class="text-xs text-slate-400 flex flex-wrap gap-x-4 gap-y-1"><span><i class="fa-solid fa-calendar-days mr-1 text-amber-400"></i>${appState.name}</span><span><i class="fa-solid fa-users mr-1 text-slate-300"></i>${(team.players || []).length} jugadores</span><span><i class="fa-solid fa-futbol mr-1 text-emerald-400"></i>${standing.gf} goles</span><span><i class="fa-solid fa-trophy mr-1 text-amber-400"></i>${getTeamTrophyTotalWins(getTeamTrophies(team))} copas</span><span><i class="fa-solid fa-layer-group mr-1 text-sky-400"></i>${phaseTitle}</span></div>
                            </div>
                        </div>
                        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div><div class="text-[9px] uppercase tracking-wider text-slate-500 font-bold mb-1.5">Partido anterior</div>${renderClubMiniMatch(previousMatch, team.id, 'Sin partidos jugados')}</div>
                            <div><div class="text-[9px] uppercase tracking-wider text-slate-500 font-bold mb-1.5">Partido siguiente</div>${renderClubMiniMatch(nextMatch, team.id, 'Sin partidos pendientes')}</div>
                        </div>
                    </div>
                </div>
                <div class="club-metrics-grid">
                    <div class="club-metric"><div class="club-metric-label">Partidos</div><div class="club-metric-value">${standing.pj}</div></div>
                    <div class="club-metric"><div class="club-metric-label">Victorias</div><div class="club-metric-value">${standing.g}</div></div>
                    <div class="club-metric"><div class="club-metric-label">Empates</div><div class="club-metric-value">${standing.e}</div></div>
                    <div class="club-metric"><div class="club-metric-label">Derrotas</div><div class="club-metric-value">${standing.p}</div></div>
                    <div class="club-metric"><div class="club-metric-label">Dif. goles</div><div class="club-metric-value">${standing.dg > 0 ? '+' + standing.dg : standing.dg}</div></div>
                    <div class="club-metric"><div class="club-metric-label">Puntos</div><div class="club-metric-value text-indigo-300">${standing.pts}</div></div>
                </div>
                <div class="club-subnav-wrap"><div class="club-subnav">${nav.map(([key, icon, label]) => `<button type="button" onclick="switchClubSubtab('${key}')" class="club-subtab-btn ${clubSubtab === key ? 'active' : ''}"><i class="fa-solid ${icon} mr-1.5"></i>${label}</button>`).join('')}</div><div class="club-phase-toolbar"><label for="club-phase-select"><i class="fa-solid fa-filter mr-1"></i>Ver</label><select id="club-phase-select" onchange="switchClubPhase(this.value)" class="club-phase-select">${clubPhaseOptions.map(option => `<option value="${escapeTransferText(option.value)}" ${clubPhaseFilter === option.value ? 'selected' : ''}>${escapeTransferText(option.label)}</option>`).join('')}</select></div></div>
                <div class="club-page-body">${bodyHtml}</div>
            </div>`;

            updateClubMusicControls(team);
            syncClubMusicForSelectedTeam({
                autoplay: !clubMusicUserPaused && document.getElementById('tab-club')?.classList.contains('active'),
                restart: false
            });
        }

        function createTwoLeggedBracketMatch(id, next = null, nextPos = null) {
            return {
                id, home: null, away: null,
                hScoreIda: null, aScoreIda: null,
                hScoreVuelta: null, aScoreVuelta: null,
                hScore: null, aScore: null,
                mvpIda: null, mvpVuelta: null,
                next, nextPos
            };
        }

        function createFinalBracketMatch() {
            return { id: 'final', home: null, away: null, hScore: null, aScore: null, mvp: null, next: null };
        }

        function getBracketInitialTies(bracket = appState?.bracket) {
            const configured = parseInt(bracket?.initialTies, 10);
            if ([1, 2, 4, 8].includes(configured)) return configured;
            if (bracket?.r16_1) return 8;
            if (bracket?.qf1) return 4;
            if (bracket?.sf1) return 2;
            return 1;
        }

        function getBracketFormat(bracket = appState?.bracket) {
            if (!bracket || typeof bracket !== 'object') return '4';
            if (normalizeBracketFormat(bracket.format, '') === PRELIMINARY_BRACKET_FORMAT || bracket.pre1) {
                return PRELIMINARY_BRACKET_FORMAT;
            }
            return String(getBracketInitialTies(bracket));
        }

        function normalizeBracketData(bracket) {
            if (!bracket || typeof bracket !== 'object') return initDefaultBracket();

            const format = getBracketFormat(bracket);
            bracket.format = format;
            bracket.initialTies = format === PRELIMINARY_BRACKET_FORMAT ? 4 : getBracketInitialTies(bracket);

            if (bracket.trophyUrl === undefined) bracket.trophyUrl = '';
            if (bracket.tournamentMvp === undefined) bracket.tournamentMvp = null;

            if (format === PRELIMINARY_BRACKET_FORMAT) {
                const prelimRouting = [
                    ['pre1', 'qf2', 'away'],
                    ['pre2', 'qf4', 'away'],
                    ['pre3', 'qf3', 'away'],
                    ['pre4', 'qf1', 'away']
                ];

                prelimRouting.forEach(([id, next, nextPos]) => {
                    if (!bracket[id]) bracket[id] = createTwoLeggedBracketMatch(id, next, nextPos);
                    bracket[id].next = next;
                    bracket[id].nextPos = nextPos;
                    if (bracket[id].propagatedWinner === undefined) bracket[id].propagatedWinner = null;
                });

                for (let i = 1; i <= 4; i++) {
                    const id = `qf${i}`;
                    if (!bracket[id]) bracket[id] = createTwoLeggedBracketMatch(id, `sf${Math.ceil(i / 2)}`, i % 2 === 1 ? 'home' : 'away');
                }
                if (!bracket.sf1) bracket.sf1 = createTwoLeggedBracketMatch('sf1', 'final', 'home');
                if (!bracket.sf2) bracket.sf2 = createTwoLeggedBracketMatch('sf2', 'final', 'away');
                if (!bracket.final) bracket.final = createFinalBracketMatch();
            }

            // Si la eliminatoria tiene UNA sola llave, esa llave se juega a ida y vuelta.
            // También migramos una final antigua a partido único sin perder sus datos:
            // el marcador anterior pasa a considerarse la ida.
            if (format !== PRELIMINARY_BRACKET_FORMAT && bracket.initialTies === 1) {
                const currentFinal = bracket.final && typeof bracket.final === 'object' ? bracket.final : {};
                if (currentFinal.hScoreIda === undefined) {
                    const upgradedFinal = createTwoLeggedBracketMatch('final', null, null);
                    bracket.final = {
                        ...upgradedFinal,
                        ...currentFinal,
                        id: 'final',
                        next: null,
                        nextPos: null,
                        hScoreIda: currentFinal.hScore ?? null,
                        aScoreIda: currentFinal.aScore ?? null,
                        hScoreVuelta: null,
                        aScoreVuelta: null,
                        hScore: currentFinal.hScore ?? null,
                        aScore: currentFinal.aScore ?? null,
                        mvpIda: currentFinal.mvp ?? null,
                        mvpVuelta: null
                    };
                }
            }

            return bracket;
        }

        function getBracketRounds(bracket = appState?.bracket) {
            if (!bracket) return [];

            const format = getBracketFormat(bracket);
            if (format === PRELIMINARY_BRACKET_FORMAT) {
                return [
                    { name: 'Preliminar', keys: ['pre1', 'pre2', 'pre3', 'pre4'], twoLegged: true },
                    { name: 'Cuartos', keys: ['qf1', 'qf2', 'qf3', 'qf4'], twoLegged: true },
                    { name: 'Semifinal', keys: ['sf1', 'sf2'], twoLegged: true },
                    { name: 'Final', keys: ['final'], twoLegged: false }
                ].map(round => ({ ...round, keys: round.keys.filter(key => bracket[key]) }))
                 .filter(round => round.keys.length > 0);
            }

            const initialTies = getBracketInitialTies(bracket);
            const rounds = [];
            if (initialTies >= 8) rounds.push({ name: 'Octavos', keys: Array.from({length: 8}, (_, i) => `r16_${i + 1}`), twoLegged: true });
            if (initialTies >= 4) rounds.push({ name: 'Cuartos', keys: Array.from({length: 4}, (_, i) => `qf${i + 1}`), twoLegged: true });
            if (initialTies >= 2) rounds.push({ name: 'Semifinal', keys: ['sf1', 'sf2'], twoLegged: true });
            rounds.push({ name: 'Final', keys: ['final'], twoLegged: initialTies === 1 });
            return rounds.map(round => ({ ...round, keys: round.keys.filter(key => bracket[key]) })).filter(round => round.keys.length > 0);
        }

        function getBracketMatchEntries(bracket = appState?.bracket) {
            let order = 0;
            const entries = [];
            getBracketRounds(bracket).forEach(round => {
                round.keys.forEach((key, index) => {
                    entries.push({
                        key,
                        match: bracket[key],
                        title: round.name === 'Final' ? 'Final' : `${round.name} ${index + 1}`,
                        roundName: round.name,
                        isTwoLegged: round.twoLegged,
                        order: order++
                    });
                });
            });
            return entries;
        }

        function initDefaultBracket(formatOrInitialTies = 4) {
            const format = normalizeBracketFormat(formatOrInitialTies, '4');
            const initialTies = format === PRELIMINARY_BRACKET_FORMAT
                ? 4
                : normalizeEditionInitialTies(format, 4);

            const bracket = {
                format,
                initialTies,
                trophyUrl: '',
                tournamentMvp: null
            };

            if (format === PRELIMINARY_BRACKET_FORMAT) {
                const prelimRouting = [
                    ['pre1', 'qf2', 'away'],
                    ['pre2', 'qf4', 'away'],
                    ['pre3', 'qf3', 'away'],
                    ['pre4', 'qf1', 'away']
                ];

                prelimRouting.forEach(([id, next, nextPos]) => {
                    bracket[id] = createTwoLeggedBracketMatch(id, next, nextPos);
                    bracket[id].propagatedWinner = null;
                });

                for (let i = 1; i <= 4; i++) {
                    bracket[`qf${i}`] = createTwoLeggedBracketMatch(`qf${i}`, `sf${Math.ceil(i / 2)}`, i % 2 === 1 ? 'home' : 'away');
                }

                bracket.sf1 = createTwoLeggedBracketMatch('sf1', 'final', 'home');
                bracket.sf2 = createTwoLeggedBracketMatch('sf2', 'final', 'away');
                bracket.final = createFinalBracketMatch();
                return bracket;
            }

            if (initialTies >= 8) {
                for (let i = 1; i <= 8; i++) {
                    bracket[`r16_${i}`] = createTwoLeggedBracketMatch(`r16_${i}`, `qf${Math.ceil(i / 2)}`, i % 2 === 1 ? 'home' : 'away');
                }
            }
            if (initialTies >= 4) {
                for (let i = 1; i <= 4; i++) {
                    bracket[`qf${i}`] = createTwoLeggedBracketMatch(`qf${i}`, `sf${Math.ceil(i / 2)}`, i % 2 === 1 ? 'home' : 'away');
                }
            }
            if (initialTies >= 2) {
                bracket.sf1 = createTwoLeggedBracketMatch('sf1', 'final', 'home');
                bracket.sf2 = createTwoLeggedBracketMatch('sf2', 'final', 'away');
            }
            bracket.final = initialTies === 1
                ? createTwoLeggedBracketMatch('final', null, null)
                : createFinalBracketMatch();
            return bracket;
        }

        function getCompletedTwoLeggedWinner(match) {
            if (!match || !match.home || !match.away) return null;

            const required = [
                match.hScoreIda,
                match.aScoreIda,
                match.hScoreVuelta,
                match.aScoreVuelta
            ];
            if (required.some(value => value === null || value === undefined || value === '')) {
                return null;
            }

            const homeTotal = required[0] * 1 + required[2] * 1;
            const awayTotal = required[1] * 1 + required[3] * 1;
            if (!Number.isFinite(homeTotal) || !Number.isFinite(awayTotal) || homeTotal === awayTotal) {
                return null;
            }

            return homeTotal > awayTotal ? match.home : match.away;
        }

        function syncPreliminaryWinnerSlots(bracket = appState?.bracket) {
            if (!bracket || getBracketFormat(bracket) !== PRELIMINARY_BRACKET_FORMAT) return;

            ['pre1', 'pre2', 'pre3', 'pre4'].forEach(key => {
                const match = bracket[key];
                if (!match?.next || !match?.nextPos || !bracket[match.next]) return;

                const target = bracket[match.next];
                const slot = match.nextPos;
                const previousAutoWinner = match.propagatedWinner || null;
                const winner = getCompletedTwoLeggedWinner(match);
                const currentValue = target[slot] || null;

                if (winner) {
                    // Si el usuario no tocó manualmente el cupo de cuartos,
                    // actualizamos automáticamente al ganador de la preliminar.
                    if (!currentValue || currentValue === previousAutoWinner) {
                        if (currentValue !== winner) {
                            target[slot] = winner;
                            const lineupKey = slot === 'home' ? 'lineupHome' : 'lineupAway';
                            const formationKey = slot === 'home' ? 'formationHome' : 'formationAway';
                            target[lineupKey] = [];
                            target[formationKey] = '4-3-3';
                        }
                    }
                    match.propagatedWinner = winner;
                } else {
                    // Si el resultado deja de ser válido/queda empatado, solo limpiamos
                    // el cupo si seguía siendo el valor que nosotros habíamos propagado.
                    if (previousAutoWinner && currentValue === previousAutoWinner) {
                        target[slot] = null;
                        const lineupKey = slot === 'home' ? 'lineupHome' : 'lineupAway';
                        const formationKey = slot === 'home' ? 'formationHome' : 'formationAway';
                        target[lineupKey] = [];
                        target[formationKey] = '4-3-3';
                    }
                    match.propagatedWinner = null;
                }
            });
        }

        function getSeedOrder(teamCount) {
            if (teamCount <= 2) return [1, 2];
            let order = [1, 2];
            while (order.length < teamCount) {
                const sum = order.length * 2 + 1;
                order = order.flatMap(seed => [seed, sum - seed]);
            }
            return order;
        }

        window.changeBracketSize = async function(value) {
            const newFormat = normalizeBracketFormat(value, getBracketFormat(appState.bracket));
            const newInitialTies = newFormat === PRELIMINARY_BRACKET_FORMAT
                ? 4
                : normalizeEditionInitialTies(newFormat, 4);
            const select = document.getElementById('bracket-size-select');
            const currentFormat = getBracketFormat(appState.bracket);
            if (newFormat === currentFormat) return;

            const hasBracketData = getBracketMatchEntries(appState.bracket).some(({match}) => {
                if (!match) return false;
                return Boolean(match.home || match.away || match.hScore !== null || match.aScore !== null ||
                    match.hScoreIda != null || match.aScoreIda != null || match.hScoreVuelta != null || match.aScoreVuelta != null ||
                    (match.lineupHome && match.lineupHome.length) || (match.lineupAway && match.lineupAway.length));
            });

            if (hasBracketData) {
                const ok = confirm(`Cambiar a "${getBracketFormatLabel(newFormat)}" reiniciará el cuadro de esta eliminatoria.\n\nEl fondo y el trofeo se conservarán, pero se borrarán cruces, marcadores, MVP y alineaciones del cuadro actual. ¿Continuar?`);
                if (!ok) {
                    if (select) select.value = currentFormat;
                    return;
                }
            }

            const trophyUrl = appState.bracket?.trophyUrl || '';
            const tournamentMvp = appState.bracket?.tournamentMvp || null;

            // IMPORTANTE: solo sustituimos el cuadro de la edición activa.
            appState.bracket = initDefaultBracket(newFormat);
            appState.bracket.trophyUrl = trophyUrl;
            appState.bracket.tournamentMvp = tournamentMvp;

            const activeEdition = appState.bracketEditions.find(e => e.id === appState.activeBracketId);
            if (activeEdition) {
                activeEdition.format = newFormat;
                activeEdition.initialTies = newInitialTies;
                activeEdition.data = appState.bracket;
            }

            syncActiveBracketEdition();
            markActiveBracketDirty();
            renderCompetitionSelectors();
            renderBracket();
            showToast(`Cuadro configurado · ${getBracketFormatLabel(newFormat)} · pendiente de Guardar`);
        };

        window.generateBracketFromStandings = async function() {
            const format = getBracketFormat(appState.bracket);
            const initialTies = format === PRELIMINARY_BRACKET_FORMAT ? 4 : getBracketInitialTies(appState.bracket);
            const teamCount = getBracketFormatTeamCount(format);

            if(confirm(`¿Seguro que quieres generar los cruces con los Top ${teamCount} de la tabla actual? Se sobreescribirán los datos manuales del cuadro.`)) {
                const standings = calculateStandings();
                if(standings.length < teamCount) {
                    showToast(`No hay suficientes equipos (se necesitan ${teamCount}).`);
                    return;
                }

                const trophyUrl = appState.bracket?.trophyUrl || '';
                const tournamentMvp = appState.bracket?.tournamentMvp || null;
                appState.bracket = initDefaultBracket(format);
                appState.bracket.trophyUrl = trophyUrl;
                appState.bracket.tournamentMvp = tournamentMvp;

                if (format === PRELIMINARY_BRACKET_FORMAT) {
                    // Modelo solicitado:
                    // Preliminar: 5º-12º, 6º-11º, 7º-10º, 8º-9º.
                    // Cuartos: 1º vs ganador 8º/9º; 4º vs ganador 5º/12º;
                    //          2º vs ganador 7º/10º; 3º vs ganador 6º/11º.
                    const prelimSeeds = [
                        [5, 12],
                        [6, 11],
                        [7, 10],
                        [8, 9]
                    ];

                    prelimSeeds.forEach(([homeSeed, awaySeed], index) => {
                        const match = appState.bracket[`pre${index + 1}`];
                        match.home = standings[homeSeed - 1]?.id || null;
                        match.away = standings[awaySeed - 1]?.id || null;
                    });

                    const directQuarterSeeds = [
                        ['qf1', 1],
                        ['qf2', 4],
                        ['qf3', 2],
                        ['qf4', 3]
                    ];
                    directQuarterSeeds.forEach(([key, seed]) => {
                        appState.bracket[key].home = standings[seed - 1]?.id || null;
                        appState.bracket[key].away = null;
                    });
                } else {
                    const firstRound = getBracketRounds(appState.bracket)[0];
                    const seedOrder = getSeedOrder(teamCount);
                    firstRound.keys.forEach((key, i) => {
                        const homeSeed = seedOrder[i * 2];
                        const awaySeed = seedOrder[i * 2 + 1];
                        appState.bracket[key].home = standings[homeSeed - 1]?.id || null;
                        appState.bracket[key].away = standings[awaySeed - 1]?.id || null;
                    });
                }

                syncActiveBracketEdition();
                markActiveBracketDirty();
                renderBracket();
                showToast(`Top ${teamCount} armado · pendiente de Guardar`);
            }
        };

        let bracketTeamOptionsCache = new Map();
        let bracketMvpOptionsCache = new Map();

        function resetBracketOptionCaches() {
            bracketTeamOptionsCache = new Map();
            bracketMvpOptionsCache = new Map();
        }

        function getTeamOptions(selectedId) {
            const cacheKey = selectedId || '__empty__';
            if (bracketTeamOptionsCache.has(cacheKey)) return bracketTeamOptionsCache.get(cacheKey);

            let options = `<option value="">-- Equipo --</option>`;
            appState.teams.forEach(t => {
                options += `<option value="${t.id}" ${t.id === selectedId ? 'selected' : ''}>${t.name}</option>`;
            });
            bracketTeamOptionsCache.set(cacheKey, options);
            return options;
        }

        function getBracketMvpOptions(homeId, awayId, selectedMvpId, defaultText) {
            const cacheKey = `${homeId || ''}|${awayId || ''}|${selectedMvpId || ''}|${defaultText}`;
            if (bracketMvpOptionsCache.has(cacheKey)) return bracketMvpOptionsCache.get(cacheKey);

            let options = `<option value="">- ${defaultText} -</option>`;
            const addTeamPlayers = (teamId) => {
                const team = appState.teams.find(t => t.id === teamId);
                if (team && team.players && team.players.length > 0) {
                    options += `<optgroup label="${team.name}">`;
                    team.players.forEach(p => {
                        options += `<option value="${p.id}" ${p.id === selectedMvpId ? 'selected' : ''}>${p.name}</option>`;
                    });
                    options += `</optgroup>`;
                }
            };
            if(homeId) addTeamPlayers(homeId);
            if(awayId) addTeamPlayers(awayId);

            bracketMvpOptionsCache.set(cacheKey, options);
            return options;
        }

        function getAllPlayersOptions(selectedMvpId, defaultText) {
            let options = `<option value="">- ${defaultText} -</option>`;
            appState.teams.forEach(team => {
                if (team && team.players && team.players.length > 0) {
                    options += `<optgroup label="${team.name}">`;
                    team.players.forEach(p => {
                        options += `<option value="${p.id}" ${p.id === selectedMvpId ? 'selected' : ''}>${p.name}</option>`;
                    });
                    options += `</optgroup>`;
                }
            });
            return options;
        }

        let bracketSaveTimer = null;

        function scheduleBracketSave() {
            if (!isAdmin || !isAuthenticatedUser(currentUser?.id)) return;

            // SIN AUTOGUARDADO:
            // los inputs ya actualizan appState.bracket en memoria para que global,
            // clasificados y UI reaccionen al instante, pero Supabase no se toca.
            markActiveBracketDirty();
        }

        function cancelPendingBracketSave() {
            // Compatibilidad con versiones anteriores. Ya no existe ningún timer
            // de resultados de eliminatoria que pueda disparar un guardado tardío.
            if (bracketSaveTimer) {
                clearTimeout(bracketSaveTimer);
                bracketSaveTimer = null;
            }
        }

        function getBracketEntryById(matchId) {
            return getBracketMatchEntries(appState?.bracket).find(entry => entry.key === matchId) || null;
        }

        function refreshBracketMatchCard(matchId) {
            if (!matchId || !appState?.bracket?.[matchId]) return;
            const card = document.querySelector(`[data-bracket-card="${matchId}"]`);
            if (!card) return;

            const entry = getBracketEntryById(matchId);
            if (!entry) return;

            resetBracketOptionCaches();

            const isFinal = entry.roundName === 'Final';
            const title = isFinal ? 'FINAL' : entry.title;
            const matchHtml = createBracketMatch(appState.bracket[matchId], title, entry.isTwoLegged);

            if (isFinal) {
                renderBracket();
                return;
            }

            card.innerHTML = matchHtml;
            applyImageReferrerPolicy(card);
        }

        function updateSingleBracketAggregate(match) {
            if (!match || match.hScoreIda === undefined) return;

            const values = [
                match.hScoreIda, match.aScoreIda,
                match.hScoreVuelta, match.aScoreVuelta
            ];
            const hasAnyScore = values.some(v => v !== null && v !== undefined && v !== '');

            if (!hasAnyScore) {
                match.hScore = null;
                match.aScore = null;
                return;
            }

            const hI = match.hScoreIda !== null && match.hScoreIda !== '' ? parseInt(match.hScoreIda, 10) || 0 : 0;
            const hV = match.hScoreVuelta !== null && match.hScoreVuelta !== '' ? parseInt(match.hScoreVuelta, 10) || 0 : 0;
            const aI = match.aScoreIda !== null && match.aScoreIda !== '' ? parseInt(match.aScoreIda, 10) || 0 : 0;
            const aV = match.aScoreVuelta !== null && match.aScoreVuelta !== '' ? parseInt(match.aScoreVuelta, 10) || 0 : 0;

            match.hScore = String(hI + hV);
            match.aScore = String(aI + aV);
        }

        function updateBracketAggregateDisplay(matchId) {
            const match = appState?.bracket?.[matchId];
            const card = document.querySelector(`[data-bracket-card="${matchId}"]`);
            if (!match || !card) return;

            const homeTotal = card.querySelector('[data-bracket-total="home"]');
            const awayTotal = card.querySelector('[data-bracket-total="away"]');

            if (homeTotal) homeTotal.textContent = match.hScore !== null && match.hScore !== undefined && match.hScore !== '' ? match.hScore : '-';
            if (awayTotal) awayTotal.textContent = match.aScore !== null && match.aScore !== undefined && match.aScore !== '' ? match.aScore : '-';
        }

        function updateBracketWinnerClassesInPlace(matchId) {
            const match = appState?.bracket?.[matchId];
            const card = document.querySelector(`[data-bracket-card="${matchId}"]`);
            if (!match || !card) return;

            const rows = card.querySelectorAll('.bracket-match > .bracket-team');
            if (rows.length < 2) return;

            rows[0].classList.remove('winner');
            rows[1].classList.remove('winner');

            const hasHome = match.hScore !== null && match.hScore !== undefined && match.hScore !== '';
            const hasAway = match.aScore !== null && match.aScore !== undefined && match.aScore !== '';
            if (!hasHome || !hasAway) return;

            const home = parseInt(match.hScore, 10);
            const away = parseInt(match.aScore, 10);
            if (!Number.isFinite(home) || !Number.isFinite(away) || home === away) return;

            if (home > away) rows[0].classList.add('winner');
            else rows[1].classList.add('winner');
        }

        function getPreliminaryTargetSnapshot(match) {
            if (!match?.next || !match?.nextPos || !appState?.bracket?.[match.next]) return null;
            return {
                nextMatchId: match.next,
                slot: match.nextPos,
                value: appState.bracket[match.next][match.nextPos] || null
            };
        }

        window.onBracketScoreInput = function(input) {
            if (!isAdmin || !isAuthenticatedUser(currentUser?.id)) {
                // Seguridad UI adicional: un espectador nunca modifica el estado local.
                renderBracket();
                applyAdminUiRestrictions();
                return;
            }
            if (!input || !appState?.bracket) return;

            const matchId = input.dataset.bracketId;
            const type = input.dataset.type;
            if (!matchId || !type) return;

            const match = appState.bracket[matchId];
            if (!match) return;

            // El valor se copia al estado EN CADA TECLA, incluida la borrada.
            // Así no dependemos del blur/change del input.
            match[type] = input.value === '' ? null : input.value;

            updateSingleBracketAggregate(match);

            // Guardamos cómo estaba el cruce receptor antes de recalcular
            // la clasificación preliminar.
            const targetBefore = getPreliminaryTargetSnapshot(match);

            syncPreliminaryWinnerSlots(appState.bracket);

            // Actualización visual local: NO reconstruye la llave que el usuario
            // está editando, por lo que no puede restaurar otros inputs.
            updateBracketAggregateDisplay(matchId);
            updateBracketWinnerClassesInPlace(matchId);

            // Solo reconstruimos el cruce siguiente si realmente cambió
            // el equipo propagado desde una preliminar.
            if (targetBefore) {
                const targetAfter = appState.bracket[targetBefore.nextMatchId]?.[targetBefore.slot] || null;
                if (targetAfter !== targetBefore.value) {
                    refreshBracketMatchCard(targetBefore.nextMatchId);
                }
            }

            scheduleBracketSave();
        };

        window.onBracketFieldChange = function(input) {
            if (!isAdmin || !isAuthenticatedUser(currentUser?.id)) {
                renderBracket();
                applyAdminUiRestrictions();
                return;
            }
            if (!input || !appState?.bracket) return;

            const matchId = input.dataset.bracketId;
            const type = input.dataset.type;
            if (!matchId || !type) return;

            if (matchId === 'root' && type === 'tournamentMvp') {
                appState.bracket.tournamentMvp = input.value === '' ? null : input.value;
                scheduleBracketSave();
                return;
            }

            const match = appState.bracket[matchId];
            if (!match) return;
            const value = input.value === '' ? null : input.value;

            if (type === 'home-id' || type === 'away-id') {
                const teamKey = type === 'home-id' ? 'home' : 'away';
                const lineupKey = type === 'home-id' ? 'lineupHome' : 'lineupAway';
                const formationKey = type === 'home-id' ? 'formationHome' : 'formationAway';

                if (match[teamKey] !== value) {
                    match[teamKey] = value;
                    match[lineupKey] = [];
                    match[formationKey] = '4-3-3';
                }

                // Cambiar un equipo sí requiere regenerar esa tarjeta porque
                // cambian escudo, lista de MVP y alineación.
                const nextMatchId = match.next || null;
                syncPreliminaryWinnerSlots(appState.bracket);
                refreshBracketMatchCard(matchId);

                if (nextMatchId && appState.bracket[nextMatchId]) {
                    refreshBracketMatchCard(nextMatchId);
                }
            } else {
                // MVP y otros selects no necesitan reconstruir toda la llave.
                match[type] = value;
            }

            scheduleBracketSave();
        };

        function createBracketMatch(matchData, title, isTwoLegged = false) {
            const homeTeam = appState.teams.find(t => t.id === matchData.home);
            const awayTeam = appState.teams.find(t => t.id === matchData.away);
            const hG = matchData.hScore !== null ? parseInt(matchData.hScore) : -1;
            const aG = matchData.aScore !== null ? parseInt(matchData.aScore) : -1;
            let homeWinnerClass = hG > aG && hG !== -1 ? 'winner' : '';
            let awayWinnerClass = aG > hG && aG !== -1 ? 'winner' : '';
            const homeSelect = `<select class="text-xs max-w-[100px] bg-transparent outline-none truncate" data-bracket-id="${matchData.id}" data-type="home-id" onchange="onBracketFieldChange(this)">${getTeamOptions(matchData.home)}</select>`;
            const awaySelect = `<select class="text-xs max-w-[100px] bg-transparent outline-none truncate" data-bracket-id="${matchData.id}" data-type="away-id" onchange="onBracketFieldChange(this)">${getTeamOptions(matchData.away)}</select>`;

            let mvpSection = '';
            if (isTwoLegged) {
                mvpSection = `
                    <div class="bg-amber-50/50 p-1.5 border-t border-amber-100 flex gap-2 rounded-b-lg">
                        <select class="bracket-input flex-1 text-[10px] font-medium border border-amber-300 bg-white text-amber-900 rounded outline-none truncate" data-bracket-id="${matchData.id}" data-type="mvpIda" onchange="onBracketFieldChange(this)">${getBracketMvpOptions(matchData.home, matchData.away, matchData.mvpIda, 'MVP Ida')}</select>
                        <select class="bracket-input flex-1 text-[10px] font-medium border border-amber-300 bg-white text-amber-900 rounded outline-none truncate" data-bracket-id="${matchData.id}" data-type="mvpVuelta" onchange="onBracketFieldChange(this)">${getBracketMvpOptions(matchData.home, matchData.away, matchData.mvpVuelta, 'MVP Vta')}</select>
                    </div>
                `;
            } else {
                mvpSection = `
                    <div class="bg-amber-50/50 p-1.5 border-t border-amber-100 flex rounded-b-lg">
                        <select class="bracket-input w-full text-[11px] font-medium border border-amber-300 bg-white text-amber-900 rounded p-1 outline-none truncate text-center" data-bracket-id="${matchData.id}" data-type="mvp" onchange="onBracketFieldChange(this)">${getBracketMvpOptions(matchData.home, matchData.away, matchData.mvp, 'Elegir MVP de la Final')}</select>
                    </div>
                `;
            }

            if (isTwoLegged) {
                return `
                    <div class="flex justify-between items-end mb-1">
                        <div class="flex items-center gap-1">
                            <div class="text-xs font-bold text-slate-400 ml-1">${title}</div>
                            <button onclick="openLineup('${matchData.id}', true)" class="text-[10px] bg-slate-200 text-slate-600 px-1.5 py-0.5 rounded hover:bg-slate-300 transition-colors shadow-sm" title="11 Inicial"><i class="fa-solid fa-chess-board"></i></button>
                        </div>
                        <div class="bracket-score-header"><span>Ida</span><span>Vta</span><span class="font-bold text-slate-500">Glb</span></div>
                    </div>
                    <div class="bracket-match flex flex-col !border-b-0">
                        <div class="bracket-team ${homeWinnerClass}">${homeTeam ? `<img src="${homeTeam.logo}" class="w-5 h-5 rounded-full mr-2 object-contain bg-white">` : '<div class="w-5 h-5 rounded-full mr-2 bg-slate-200"></div>'}${homeSelect}
                            <div class="ml-auto flex"><input type="number" class="bracket-score-input two-legged bracket-input" data-bracket-id="${matchData.id}" data-type="hScoreIda" value="${matchData.hScoreIda !== null ? matchData.hScoreIda : ''}" oninput="onBracketScoreInput(this)"><input type="number" class="bracket-score-input two-legged bracket-input" data-bracket-id="${matchData.id}" data-type="hScoreVuelta" value="${matchData.hScoreVuelta !== null ? matchData.hScoreVuelta : ''}" oninput="onBracketScoreInput(this)"><span class="bracket-score-total" data-bracket-total="home">${matchData.hScore !== null ? matchData.hScore : '-'}</span></div>
                        </div>
                        <div class="bracket-team ${awayWinnerClass}">${awayTeam ? `<img src="${awayTeam.logo}" class="w-5 h-5 rounded-full mr-2 object-contain bg-white">` : '<div class="w-5 h-5 rounded-full mr-2 bg-slate-200"></div>'}${awaySelect}
                            <div class="ml-auto flex"><input type="number" class="bracket-score-input two-legged bracket-input" data-bracket-id="${matchData.id}" data-type="aScoreIda" value="${matchData.aScoreIda !== null ? matchData.aScoreIda : ''}" oninput="onBracketScoreInput(this)"><input type="number" class="bracket-score-input two-legged bracket-input" data-bracket-id="${matchData.id}" data-type="aScoreVuelta" value="${matchData.aScoreVuelta !== null ? matchData.aScoreVuelta : ''}" oninput="onBracketScoreInput(this)"><span class="bracket-score-total" data-bracket-total="away">${matchData.aScore !== null ? matchData.aScore : '-'}</span></div>
                        </div>
                        ${mvpSection}
                    </div>
                `;
            } else {
                return `
                    <div class="flex items-center gap-1 mb-1 ml-1"><div class="text-xs font-bold text-slate-400">${title}</div><button onclick="openLineup('${matchData.id}', true)" class="text-[10px] bg-slate-200 text-slate-600 px-1.5 py-0.5 rounded hover:bg-slate-300 transition-colors shadow-sm" title="11 Inicial"><i class="fa-solid fa-chess-board"></i></button></div>
                    <div class="bracket-match flex flex-col !border-b-0">
                        <div class="bracket-team ${homeWinnerClass}">${homeTeam ? `<img src="${homeTeam.logo}" class="w-5 h-5 rounded-full mr-2 object-contain bg-white">` : '<div class="w-5 h-5 rounded-full mr-2 bg-slate-200"></div>'}${homeSelect}<input type="number" class="bracket-score-input bracket-input" data-bracket-id="${matchData.id}" data-type="hScore" value="${matchData.hScore !== null ? matchData.hScore : ''}" oninput="onBracketScoreInput(this)"></div>
                        <div class="bracket-team ${awayWinnerClass}">${awayTeam ? `<img src="${awayTeam.logo}" class="w-5 h-5 rounded-full mr-2 object-contain bg-white">` : '<div class="w-5 h-5 rounded-full mr-2 bg-slate-200"></div>'}${awaySelect}<input type="number" class="bracket-score-input bracket-input" data-bracket-id="${matchData.id}" data-type="aScore" value="${matchData.aScore !== null ? matchData.aScore : ''}" oninput="onBracketScoreInput(this)"></div>
                        ${mvpSection}
                    </div>
                `;
            }
        }

        function renderBracket() {
            const activeEdition = appState?.bracketEditions?.find(e => e.id === appState.activeBracketId);
            const savedFormat = normalizeBracketFormat(
                activeEdition?.format,
                getBracketFormat(activeEdition?.data || appState.bracket || initDefaultBracket())
            );
            const savedInitialTies = savedFormat === PRELIMINARY_BRACKET_FORMAT
                ? 4
                : normalizeEditionInitialTies(
                    activeEdition?.initialTies,
                    getBracketInitialTies(activeEdition?.data || appState.bracket || initDefaultBracket())
                );

            if (!appState.bracket) appState.bracket = initDefaultBracket(savedFormat);
            appState.bracket = normalizeBracketData(appState.bracket);
            appState.bracket.format = savedFormat;
            appState.bracket.initialTies = savedInitialTies;

            if (activeEdition && isAdmin && isAuthenticatedUser(currentUser?.id)) {
                activeEdition.format = savedFormat;
                activeEdition.initialTies = savedInitialTies;
                activeEdition.data = appState.bracket;
            }

            const b = appState.bracket;
            const initialTies = savedInitialTies;

            // La propagación automática modifica el cuadro y por eso es solo admin.
            if (isAdmin && isAuthenticatedUser(currentUser?.id)) {
                syncPreliminaryWinnerSlots(b);
            }
            resetBracketOptionCaches();

            const sizeSelect = document.getElementById('bracket-size-select');
            if (sizeSelect) sizeSelect.value = savedFormat;
            const generateBtn = document.getElementById('btn-generate-bracket');
            if (generateBtn) generateBtn.innerHTML = `<i class="fa-solid fa-wand-magic-sparkles"></i> Armar Top ${getBracketFormatTeamCount(savedFormat)}`;
            const formatHelp = document.getElementById('elimination-format-help');
            if (formatHelp) {
                if (savedFormat === PRELIMINARY_BRACKET_FORMAT) {
                    formatHelp.textContent = 'Preliminar editable: 4 llaves a ida y vuelta. Por defecto: 5.º-12.º, 6.º-11.º, 7.º-10.º y 8.º-9.º; los cuatro primeros pasan directo a cuartos. Puedes cambiar manualmente cualquier equipo.';
                } else {
                    formatHelp.textContent = initialTies === 1
                        ? 'Única llave a ida y vuelta. El global se calcula automáticamente con ambos partidos.'
                        : 'Las rondas previas se juegan a ida y vuelta. Final a partido único. El global se calcula automáticamente.';
                }
            }

            const trophyImg = b.trophyUrl
                ? (
                    isAdmin
                        ? `<img src="${b.trophyUrl}" class="w-12 h-12 mx-auto object-contain cursor-pointer hover:opacity-80 transition-opacity drop-shadow-md" onclick="changeTrophy()" title="Cambiar Trofeo">`
                        : `<img src="${b.trophyUrl}" class="w-12 h-12 mx-auto object-contain drop-shadow-md" alt="Trofeo">`
                )
                : (
                    isAdmin
                        ? `<i class="fa-solid fa-trophy text-amber-400 text-3xl cursor-pointer hover:text-amber-500 transition-colors drop-shadow-md" onclick="changeTrophy()" title="Añadir imagen de Trofeo"></i>`
                        : `<i class="fa-solid fa-trophy text-amber-400 text-3xl drop-shadow-md"></i>`
                );

            const tournamentMvpOpts = getAllPlayersOptions(b.tournamentMvp, 'MVP del Torneo');
            const tournamentMvpBlock = `
                <div class="mt-4 bg-amber-50 border border-amber-300 rounded-xl p-3 shadow-sm text-center">
                    <div class="text-amber-800 font-bold text-[11px] mb-1.5 flex items-center justify-center gap-1">
                        <i class="fa-solid fa-star"></i> MVP DEL TORNEO
                    </div>
                    <select class="bracket-input w-full text-xs font-semibold border border-amber-400 bg-white text-amber-900 rounded p-1.5 outline-none truncate text-center" data-bracket-id="root" data-type="tournamentMvp" onchange="onBracketFieldChange(this)">
                        ${tournamentMvpOpts}
                    </select>
                </div>
            `;

            const rounds = getBracketRounds(b);
            bracketContainer.innerHTML = rounds.map((round, roundIndex) => {
                const isFinal = round.name === 'Final';
                const matchesHtml = round.keys.map((key, index) => {
                    const title = isFinal ? 'FINAL' : `${round.name} ${index + 1}`;
                    const matchHtml = createBracketMatch(b[key], title, round.twoLegged);
                    if (isFinal) return `<div data-bracket-card="${key}"><div class="text-center mb-2">${trophyImg}</div>${matchHtml}${tournamentMvpBlock}</div>`;
                    return `<div data-bracket-card="${key}">${matchHtml}</div>`;
                }).join('');
                const gapClass = round.keys.length <= 2 ? 'gap-12' : 'gap-4';
                return `<div class="bracket-column ${isFinal ? 'justify-center' : ''} ${gapClass}">${matchesHtml}</div>`;
            }).join('');

            updateBracketSaveButtonState();
        }

        window.changeTrophy = async function() {
            if (!adminActionAllowed()) return;
            if(!appState.bracket) appState.bracket = initDefaultBracket();

            const url = prompt(
                "Ingresa la URL de la imagen del trofeo (deja en blanco para usar el ícono por defecto):",
                appState.bracket.trophyUrl || ""
            );

            if (url !== null) {
                appState.bracket.trophyUrl = url.trim();
                markActiveBracketDirty();
                renderBracket();
                showToast('Trofeo actualizado en borrador. Pulsa Guardar para confirmarlo.');
            }
        };

        window.autoSaveBracket = async function(options = {}) {
            if (isApplyingRemoteState) return true;
            if(!appState.bracket) return;

            const {
                persist = false,
                rerender = false
            } = options;

            const inputs = document.querySelectorAll('#bracket-container select, #bracket-container input');

            inputs.forEach(input => {
                const id = input.dataset.bracketId;
                const type = input.dataset.type;
                if (!id || !type) return;
                let val = input.value;

                if (id === 'root' && type === 'tournamentMvp') {
                    appState.bracket.tournamentMvp = val === "" ? null : val;
                    return;
                }

                if(!appState.bracket[id]) return;

                if(type.includes('Score') || type.includes('mvp')) {
                    appState.bracket[id][type] = val === "" ? null : val;
                } else if(type === 'home-id' || type === 'away-id') {
                    const teamKey = type === 'home-id' ? 'home' : 'away';
                    const lineupKey = type === 'home-id' ? 'lineupHome' : 'lineupAway';
                    const cleanVal = val === "" ? null : val;

                    if (appState.bracket[id][teamKey] !== cleanVal) {
                        appState.bracket[id][teamKey] = cleanVal;
                        appState.bracket[id][lineupKey] = [];
                        appState.bracket[id][`formation${type === 'home-id' ? 'Home' : 'Away'}`] = '4-3-3';
                    }
                }
            });

            Object.values(appState.bracket).forEach(match => {
                if (!match || typeof match !== 'object') return;

                if (match.hScoreIda !== undefined) {
                    const hI = match.hScoreIda !== null ? parseInt(match.hScoreIda) : 0;
                    const hV = match.hScoreVuelta !== null ? parseInt(match.hScoreVuelta) : 0;
                    const aI = match.aScoreIda !== null ? parseInt(match.aScoreIda) : 0;
                    const aV = match.aScoreVuelta !== null ? parseInt(match.aScoreVuelta) : 0;

                    if(match.hScoreIda !== null || match.hScoreVuelta !== null || match.aScoreIda !== null || match.aScoreVuelta !== null) {
                        match.hScore = (hI + hV).toString();
                        match.aScore = (aI + aV).toString();
                    } else {
                        match.hScore = null;
                        match.aScore = null;
                    }
                }
            });

            // En formato preliminar, cuando las dos piernas están completas
            // el ganador ocupa automáticamente su cupo de cuartos.
            // Si el admin cambió ese cupo manualmente, no se sobrescribe.
            syncPreliminaryWinnerSlots(appState.bracket);

            const activeElement = document.activeElement;
            const activeDataId = activeElement?.dataset?.bracketId;
            const activeDataType = activeElement?.dataset?.type;

            if (rerender) {
                renderBracket();

                if(activeDataId && activeDataType) {
                    const el = document.querySelector(`[data-bracket-id="${activeDataId}"][data-type="${activeDataType}"]`);
                    if(el) el.focus();
                }
            }

            markActiveBracketDirty();

            if (persist) {
                syncActiveBracketEdition();
                const commitInfo = commitActiveBracketSnapshot();
                const saved = await saveToSupabase();

                if (!saved) {
                    restoreCommittedBracketSnapshot(commitInfo);
                    markActiveBracketDirty();
                    return false;
                }

                markActiveBracketClean();
                return true;
            }

            return true;
        };


        window.saveBracket = async function() {
            if (isApplyingRemoteState) return;
            if (!adminActionAllowed()) return;

            const competitionName = appState?.bracketEditions?.find(edition => edition.id === appState.activeBracketId)?.name
                || 'Eliminatoria';
            const saved = await window.autoSaveBracket({
                persist: true,
                rerender: false
            });

            if (saved) {
                showToast(`Cambios guardados en ${competitionName}`);
            } else {
                showToast(`No se pudieron guardar los cambios de ${competitionName}. Revisa la conexión e inténtalo de nuevo.`);
            }
        };



        // --- FINANZAS DE CLUBES ---
        function getFinanceStore() {
            if (!rootState) return normalizeFinances(null);
            rootState.finances = normalizeFinances(rootState.finances);
            return rootState.finances;
        }

        function getTeamFinanceBalance(teamId) {
            const store = getFinanceStore();
            const value = Number(store.balances[teamId]);
            return Number.isFinite(value) ? value : 0;
        }

        function setTeamFinanceBalance(teamId, amount) {
            const store = getFinanceStore();
            const value = Number(amount);
            store.balances[teamId] = Number.isFinite(value) ? Math.round(value * 1000) / 1000 : 0;
            return store.balances[teamId];
        }

        function formatFinanceAmount(amount, signed = false) {
            const value = Number(amount) || 0;
            const prefix = signed && value > 0 ? '+' : '';
            return `${prefix}${value.toLocaleString('es-ES', { minimumFractionDigits: 0, maximumFractionDigits: 3 })} M€`;
        }

        function financeRound(value) {
            return Math.round((Number(value) || 0) * 1000) / 1000;
        }

        function upsertFinanceTransaction(transaction) {
            const store = getFinanceStore();
            const amount = financeRound(transaction.amount);
            const index = store.transactions.findIndex(item => item.id === transaction.id);
            const previous = index >= 0 ? store.transactions[index] : null;

            if (previous) {
                setTeamFinanceBalance(previous.teamId, getTeamFinanceBalance(previous.teamId) - (Number(previous.amount) || 0));
            }

            if (!transaction.teamId || !Number.isFinite(amount) || amount === 0) {
                if (index >= 0) store.transactions.splice(index, 1);
                return null;
            }

            const normalized = {
                ...transaction,
                amount,
                createdAt: transaction.createdAt || previous?.createdAt || new Date().toISOString(),
                updatedAt: new Date().toISOString()
            };

            if (index >= 0) store.transactions[index] = normalized;
            else store.transactions.push(normalized);

            setTeamFinanceBalance(normalized.teamId, getTeamFinanceBalance(normalized.teamId) + amount);
            return normalized;
        }

        function removeFinanceTransaction(transactionId) {
            const store = getFinanceStore();
            const index = store.transactions.findIndex(item => item.id === transactionId);
            if (index < 0) return false;
            const previous = store.transactions[index];
            setTeamFinanceBalance(previous.teamId, getTeamFinanceBalance(previous.teamId) - (Number(previous.amount) || 0));
            store.transactions.splice(index, 1);
            return true;
        }

        function parseFinanceNumber(raw) {
            if (raw === null || raw === undefined) return 0;
            let s = String(raw).trim();
            if (!s) return 0;

            const upper = s.toUpperCase();
            const hasMillion = /(^|[^A-Z])M([^A-Z]|$)|M€|M\$|MILL/.test(upper);
            const hasThousand = /(^|[^A-Z])K([^A-Z]|$)|MIL/.test(upper);

            s = s.replace(/[^\d.,-]/g, '');
            if (!s || s === '-') return 0;

            const dotCount = (s.match(/\./g) || []).length;
            const commaCount = (s.match(/,/g) || []).length;

            // 10.000.000 / 10,000,000 -> entero absoluto.
            if ((dotCount > 1 && commaCount === 0) || (commaCount > 1 && dotCount === 0)) {
                s = s.replace(/[.,]/g, '');
            } else if (dotCount === 1 && commaCount === 1) {
                // El último separador se interpreta como decimal.
                if (s.lastIndexOf(',') > s.lastIndexOf('.')) {
                    s = s.replace(/\./g, '').replace(',', '.');
                } else {
                    s = s.replace(/,/g, '');
                }
            } else if (commaCount === 1 && dotCount === 0) {
                const decimals = s.length - s.lastIndexOf(',') - 1;
                s = decimals <= 2 ? s.replace(',', '.') : s.replace(',', '');
            } else if (dotCount === 1 && commaCount === 0) {
                const decimals = s.length - s.lastIndexOf('.') - 1;
                if (decimals === 3 && Math.abs(Number(s.replace('.', ''))) >= 1000) {
                    s = s.replace('.', '');
                }
            }

            let value = Number(s);
            if (!Number.isFinite(value)) return 0;

            if (hasMillion) return financeRound(value);
            if (hasThousand) return financeRound(value / 1000);

            // Si viene como 10.000.000 €, convertir a millones.
            if (Math.abs(value) >= 100000) return financeRound(value / 1000000);

            // En el panel y en cantidades como "25" interpretamos millones.
            return financeRound(value);
        }

        function getTransferFinanceAmount(transfer) {
            if (!transfer) return 0;
            if (Number.isFinite(Number(transfer.financeAmount))) {
                return Math.max(0, financeRound(transfer.financeAmount));
            }
            return Math.max(0, parseFinanceNumber(transfer.fee ?? transfer.amount ?? ''));
        }

        function syncTransferFinanceImpact(transfer) {
            if (!transfer?.id) return;
            const transactionId = `transfer-buy:${transfer.id}`;
            const amount = getTransferFinanceAmount(transfer);

            if (!transfer.toTeamId || transfer.toTeamId === FREE_AGENT_TEAM_ID || amount <= 0) {
                removeFinanceTransaction(transactionId);
                return;
            }

            const destination = (appState.teams || []).find(team => team.id === transfer.toTeamId);
            upsertFinanceTransaction({
                id: transactionId,
                teamId: transfer.toTeamId,
                amount: -amount,
                type: 'transfer',
                label: `Fichaje: ${transfer.playerName || 'Jugador'}`,
                detail: `${destination?.name || 'Equipo'} · ${transfer.fee || formatFinanceAmount(amount)}`,
                leagueId: appState.id,
                sourceId: transfer.id,
                createdAt: transfer.announcedAt || transfer.createdAt || new Date().toISOString()
            });
        }

        function getFinancePrizeConfig(league = appState) {
            const store = getFinanceStore();
            if (!league) return { liga1: 0, liga2: 0, eliminations: {} };
            const current = store.prizes[league.id] && typeof store.prizes[league.id] === 'object'
                ? store.prizes[league.id]
                : {};
            if (!current.eliminations || typeof current.eliminations !== 'object') current.eliminations = {};
            current.liga1 = Number(current.liga1) || 0;
            current.liga2 = Number(current.liga2) || 0;
            store.prizes[league.id] = current;
            return current;
        }

        function getDomesticChampionForFinance(league, competitionId) {
            const competition = getDomesticCompetition(league, competitionId);
            const teams = getDomesticTeams(league, competitionId);
            const matches = Array.isArray(competition?.matches) ? competition.matches : [];
            if (!competition || teams.length < 2 || matches.length === 0) return null;

            const completed = matches.every(match =>
                match.homeGoals !== null && match.homeGoals !== undefined && match.homeGoals !== '' &&
                match.awayGoals !== null && match.awayGoals !== undefined && match.awayGoals !== ''
            );
            if (!completed) return null;

            const table = {};
            teams.forEach(team => {
                table[team.id] = { ...team, pts: 0, gf: 0, gc: 0, dg: 0 };
            });

            matches.forEach(match => {
                const home = table[match.homeId];
                const away = table[match.awayId];
                if (!home || !away) return;
                const h = parseInt(match.homeGoals, 10);
                const a = parseInt(match.awayGoals, 10);
                if (!Number.isFinite(h) || !Number.isFinite(a)) return;
                home.gf += h; home.gc += a;
                away.gf += a; away.gc += h;
                if (h > a) home.pts += 3;
                else if (a > h) away.pts += 3;
                else { home.pts += 1; away.pts += 1; }
            });

            const ordered = Object.values(table)
                .map(team => ({ ...team, dg: team.gf - team.gc }))
                .sort((a, b) => b.pts - a.pts || b.dg - a.dg || b.gf - a.gf);

            return ordered[0] || null;
        }

        function reconcileCompetitionPrize(transactionId, champion, amount, label, leagueId, sourceId) {
            const prize = Math.max(0, financeRound(amount));
            if (!champion || prize <= 0) {
                removeFinanceTransaction(transactionId);
                return;
            }

            upsertFinanceTransaction({
                id: transactionId,
                teamId: champion.id,
                amount: prize,
                type: 'prize',
                label,
                detail: `Temporada ${(rootState?.leagues || []).find(l => l.id === leagueId)?.name || ''}`,
                leagueId,
                sourceId,
                createdAt: new Date().toISOString()
            });
        }

        function syncAutomaticCompetitionPrizes(league = appState) {
            if (!league || !rootState) return false;
            const store = getFinanceStore();
            const before = JSON.stringify({
                balances: store.balances,
                transactions: store.transactions
            });

            const config = getFinancePrizeConfig(league);

            const liga1Champion = getDomesticChampionForFinance(league, 'liga1');
            reconcileCompetitionPrize(
                `prize:${league.id}:liga1`,
                liga1Champion,
                config.liga1,
                `Premio campeón · Liga 1`,
                league.id,
                'liga1'
            );

            const liga2Champion = getDomesticChampionForFinance(league, 'liga2');
            reconcileCompetitionPrize(
                `prize:${league.id}:liga2`,
                liga2Champion,
                config.liga2,
                `Premio campeón · Liga 2`,
                league.id,
                'liga2'
            );

            (league.bracketEditions || []).forEach(edition => {
                const champion = getBracketChampion(
                    league,
                    getCommittedBracketData(league, edition)
                );
                const amount = Number(config.eliminations?.[edition.id]) || 0;
                reconcileCompetitionPrize(
                    `prize:${league.id}:elim:${edition.id}`,
                    champion,
                    amount,
                    `Premio campeón · ${edition.name}`,
                    league.id,
                    edition.id
                );
            });

            return before !== JSON.stringify({
                balances: store.balances,
                transactions: store.transactions
            });
        }

        window.applyManualFinanceAdjustment = async function(teamId, direction) {
            if (!adminActionAllowed()) return;

            const amountInput = document.getElementById(`finance-amount-${teamId}`);
            const reasonInput = document.getElementById(`finance-reason-${teamId}`);
            const rawAmount = parseFinanceNumber(amountInput?.value || '');
            if (!rawAmount || rawAmount <= 0) {
                showToast('Escribe una cantidad mayor que 0');
                return;
            }

            const team = (appState.teams || []).find(item => item.id === teamId);
            const amount = direction === 'subtract' ? -rawAmount : rawAmount;
            upsertFinanceTransaction({
                id: makeId('finance'),
                teamId,
                amount,
                type: 'manual',
                label: amount > 0 ? 'Ingreso manual' : 'Retiro manual',
                detail: reasonInput?.value?.trim() || 'Ajuste del administrador',
                leagueId: appState.id,
                createdAt: new Date().toISOString()
            });

            if (amountInput) amountInput.value = '';
            if (reasonInput) reasonInput.value = '';

            await saveToSupabase();
            renderFinances();
            showToast(`${team?.name || 'Equipo'}: ${formatFinanceAmount(amount, true)}`);
        };

        window.saveFinancePrizeSettings = async function() {
            if (!adminActionAllowed()) return;
            const config = getFinancePrizeConfig(appState);

            config.liga1 = Math.max(0, parseFinanceNumber(document.getElementById('finance-prize-liga1')?.value || '0'));
            config.liga2 = Math.max(0, parseFinanceNumber(document.getElementById('finance-prize-liga2')?.value || '0'));
            config.eliminations = config.eliminations || {};

            (appState.bracketEditions || []).forEach(edition => {
                config.eliminations[edition.id] = Math.max(
                    0,
                    parseFinanceNumber(document.getElementById(`finance-prize-elim-${edition.id}`)?.value || '0')
                );
            });

            syncAutomaticCompetitionPrizes(appState);
            await saveToSupabase();
            renderFinances();
            showToast('Premios guardados y finanzas actualizadas');
        };

        window.switchFinanceSeason = async function(leagueId) {
            if (!leagueId || leagueId === appState?.id) return;
            await window.switchLeagueSeason(leagueId);
            if (isAdmin) {
                switchTab('finanzas');
            }
        };

        function renderFinances() {
            if (!isAdmin || !rootState || !appState) return;

            const seasonSelect = document.getElementById('finance-season-select');
            if (seasonSelect) {
                const ordered = [...(rootState.leagues || [])].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
                seasonSelect.innerHTML = ordered.map(league =>
                    `<option value="${escapeTransferText(league.id)}" ${league.id === appState.id ? 'selected' : ''}>${escapeTransferText(league.name)}</option>`
                ).join('');
            }

            const store = getFinanceStore();
            const teams = appState.teams || [];
            const totalBalance = teams.reduce((sum, team) => sum + getTeamFinanceBalance(team.id), 0);
            const positiveTeams = teams.filter(team => getTeamFinanceBalance(team.id) >= 0).length;
            const transferSpend = store.transactions
                .filter(tx => tx.type === 'transfer' && tx.leagueId === appState.id)
                .reduce((sum, tx) => sum + Math.abs(Number(tx.amount) || 0), 0);

            const summary = document.getElementById('finance-summary');
            if (summary) {
                summary.innerHTML = `
                    <div class="finance-summary-card">
                        <div class="finance-summary-label">Fondos totales</div>
                        <div class="finance-summary-value ${totalBalance < 0 ? 'finance-balance-negative' : 'finance-balance-positive'}">${formatFinanceAmount(totalBalance)}</div>
                    </div>
                    <div class="finance-summary-card">
                        <div class="finance-summary-label">Clubes con saldo ≥ 0</div>
                        <div class="finance-summary-value">${positiveTeams} / ${teams.length}</div>
                    </div>
                    <div class="finance-summary-card">
                        <div class="finance-summary-label">Gasto en fichajes · ${escapeTransferText(appState.name)}</div>
                        <div class="finance-summary-value">${formatFinanceAmount(transferSpend)}</div>
                    </div>`;
            }

            const teamsGrid = document.getElementById('finance-teams-grid');
            if (teamsGrid) {
                teamsGrid.innerHTML = teams.map(team => {
                    const balance = getTeamFinanceBalance(team.id);
                    return `
                        <div class="finance-team-card">
                            <div class="flex items-center gap-3">
                                <img src="${escapeTransferText(team.logo || transferPlaceholder(64, 'E'))}" referrerpolicy="no-referrer" class="w-12 h-12 rounded-full object-contain bg-white border border-slate-200" onerror="this.style.visibility='hidden'">
                                <div class="min-w-0 flex-1">
                                    <div class="font-black text-slate-800 truncate">${escapeTransferText(team.name)}</div>
                                    <div class="text-xl font-black mt-0.5 ${balance < 0 ? 'finance-balance-negative' : 'finance-balance-positive'}">${formatFinanceAmount(balance)}</div>
                                </div>
                            </div>
                            <div class="grid grid-cols-1 gap-2 mt-3">
                                <input id="finance-amount-${escapeTransferText(team.id)}" type="number" min="0" step="0.1" placeholder="Cantidad (ej. 50)"
                                    class="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white">
                                <input id="finance-reason-${escapeTransferText(team.id)}" type="text" placeholder="Motivo opcional"
                                    class="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white">
                                <div class="grid grid-cols-2 gap-2">
                                    <button onclick="applyManualFinanceAdjustment('${escapeTransferText(team.id)}','add')" class="bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2 rounded-lg text-sm">
                                        <i class="fa-solid fa-plus mr-1"></i> Añadir
                                    </button>
                                    <button onclick="applyManualFinanceAdjustment('${escapeTransferText(team.id)}','subtract')" class="bg-red-50 hover:bg-red-100 border border-red-200 text-red-700 font-bold py-2 rounded-lg text-sm">
                                        <i class="fa-solid fa-minus mr-1"></i> Restar
                                    </button>
                                </div>
                            </div>
                        </div>`;
                }).join('');
            }

            const prizeConfig = getFinancePrizeConfig(appState);
            const prizes = document.getElementById('finance-prizes');
            if (prizes) {
                const rows = [
                    {
                        label: 'Campeón Liga 1',
                        id: 'finance-prize-liga1',
                        value: prizeConfig.liga1 || 0,
                        champion: getDomesticChampionForFinance(appState, 'liga1')
                    },
                    {
                        label: 'Campeón Liga 2',
                        id: 'finance-prize-liga2',
                        value: prizeConfig.liga2 || 0,
                        champion: getDomesticChampionForFinance(appState, 'liga2')
                    },
                    ...(appState.bracketEditions || []).map(edition => ({
                        label: `Campeón · ${edition.name}`,
                        id: `finance-prize-elim-${edition.id}`,
                        value: prizeConfig.eliminations?.[edition.id] || 0,
                        champion: getBracketChampion(appState, edition.data)
                    }))
                ];

                prizes.innerHTML = rows.map(row => `
                    <div class="finance-prize-row">
                        <div class="min-w-0">
                            <div class="font-bold text-slate-700 truncate">${escapeTransferText(row.label)}</div>
                            <div class="text-[10px] mt-0.5 ${row.champion ? 'text-emerald-600 font-bold' : 'text-slate-400'}">
                                ${row.champion ? `Campeón detectado: ${escapeTransferText(row.champion.name)}` : 'En curso / sin campeón definido'}
                            </div>
                        </div>
                        <div class="relative">
                            <input id="${escapeTransferText(row.id)}" type="number" min="0" step="0.1" value="${Number(row.value) || 0}"
                                class="w-full border border-slate-300 rounded-lg py-2 pl-3 pr-10 text-sm font-bold text-right bg-white">
                            <span class="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-black text-slate-400">M€</span>
                        </div>
                    </div>`).join('');
            }

            const transactions = document.getElementById('finance-transactions');
            if (transactions) {
                const teamMap = new Map();
                (rootState.leagues || []).forEach(league => {
                    (league.teams || []).forEach(team => {
                        if (!teamMap.has(team.id)) teamMap.set(team.id, team);
                    });
                });

                const rows = [...store.transactions]
                    .sort((a, b) => new Date(b.updatedAt || b.createdAt || 0) - new Date(a.updatedAt || a.createdAt || 0))
                    .slice(0, 100);

                transactions.innerHTML = rows.length ? rows.map(tx => {
                    const team = teamMap.get(tx.teamId);
                    const amount = Number(tx.amount) || 0;
                    const date = new Date(tx.updatedAt || tx.createdAt);
                    return `
                        <div class="finance-transaction-row">
                            <div class="flex items-center gap-2 min-w-0">
                                <img src="${escapeTransferText(team?.logo || transferPlaceholder(44, 'E'))}" referrerpolicy="no-referrer" class="w-8 h-8 rounded-full object-contain border bg-white" onerror="this.style.display='none'">
                                <span class="font-bold text-slate-700 truncate">${escapeTransferText(team?.name || 'Equipo')}</span>
                            </div>
                            <div class="finance-tx-description min-w-0">
                                <div class="font-semibold text-slate-700 truncate">${escapeTransferText(tx.label || 'Movimiento')}</div>
                                <div class="text-[10px] text-slate-400 truncate">${escapeTransferText(tx.detail || '')}</div>
                            </div>
                            <div class="text-right font-black ${amount < 0 ? 'text-red-600' : 'text-emerald-600'}">${formatFinanceAmount(amount, true)}</div>
                            <div class="text-right text-[10px] text-slate-400">${Number.isFinite(date.getTime()) ? date.toLocaleDateString('es-ES') : ''}</div>
                        </div>`;
                }).join('') : `<div class="p-8 text-center text-sm text-slate-400">Todavía no hay movimientos financieros.</div>`;
            }
        }


        // --- MERCADO DE TRASPASOS ---
        const FREE_AGENT_TEAM_ID = '__free_agent__';
        let editingTransferId = null;
        let pendingTransferImageData = '';

        function escapeTransferText(value) {
            return String(value ?? '')
                .replace(/&/g, '&amp;')
                .replace(/</g, '&lt;')
                .replace(/>/g, '&gt;')
                .replace(/"/g, '&quot;')
                .replace(/'/g, '&#039;');
        }

        function getKnownTransferPlayerImage(transfer) {
            if (!transfer) return '';

            const direct = String(transfer.playerImg || transfer.img || '').trim();
            if (direct) return direct;

            const playerId = transfer.playerId || transfer.id || '';
            const normalizedName = normalizeFreeAgentName(
                transfer.playerName || transfer.name || ''
            );

            const matchesPlayer = (player, allowNameFallback = true) => {
                if (!player) return false;
                if (playerId && player.id === playerId) return true;
                return allowNameFallback &&
                    normalizedName &&
                    normalizeFreeAgentName(player.name) === normalizedName;
            };

            // 1. Plantilla actual / Agente Libre.
            const currentPlayers = getAllTransferPlayers();
            let found = currentPlayers.find(player => matchesPlayer(player, false));
            if (found?.img) return found.img;

            if (normalizedName) {
                found = currentPlayers.find(player => matchesPlayer(player, true));
                if (found?.img) return found.img;
            }

            // 2. Cualquier plantilla histórica / roster de Agente Libre.
            for (const league of (rootState?.leagues || [])) {
                for (const team of (league.teams || [])) {
                    let rosterPlayer = (team.players || []).find(player => matchesPlayer(player, false));
                    if (rosterPlayer?.img) return rosterPlayer.img;

                    if (normalizedName) {
                        rosterPlayer = (team.players || []).find(player => matchesPlayer(player, true));
                        if (rosterPlayer?.img) return rosterPlayer.img;
                    }
                }

                let free = ensureLeagueFreeAgents(league).find(player => matchesPlayer(player, false));
                if (free?.img) return free.img;

                if (normalizedName) {
                    free = ensureLeagueFreeAgents(league).find(player => matchesPlayer(player, true));
                    if (free?.img) return free.img;
                }
            }

            // 3. Otro traspaso del mismo jugador con foto.
            for (const league of (rootState?.leagues || [])) {
                let foundTransfer = (league.transfers || []).find(item =>
                    String(item.playerImg || '').trim() &&
                    playerId &&
                    item.playerId === playerId
                );
                if (foundTransfer?.playerImg) return foundTransfer.playerImg;

                if (normalizedName) {
                    foundTransfer = (league.transfers || []).find(item =>
                        String(item.playerImg || '').trim() &&
                        normalizeFreeAgentName(item.playerName) === normalizedName
                    );
                    if (foundTransfer?.playerImg) return foundTransfer.playerImg;
                }
            }

            return '';
        }

        function backfillTransferPlayerImages(league) {
            if (!league || !Array.isArray(league.transfers)) return false;
            let changed = false;

            league.transfers.forEach(transfer => {
                if (String(transfer.playerImg || '').trim()) return;
                const resolved = getKnownTransferPlayerImage(transfer);
                if (!resolved) return;

                transfer.playerImg = resolved;
                changed = true;

                const player = findLeaguePlayerSnapshot(
                    league,
                    transfer.playerId,
                    transfer.playerName
                );
                if (player?.id) {
                    const free = ensureLeagueFreeAgents(league).find(item => item.id === player.id);
                    if (free && !free.img) free.img = resolved;

                    (league.teams || []).forEach(team => {
                        const rosterPlayer = (team.players || []).find(item => item.id === player.id);
                        if (rosterPlayer && !rosterPlayer.img) rosterPlayer.img = resolved;
                    });
                }
            });

            return changed;
        }

        function backfillLeagueRosterPlayerImages(league) {
            if (!league) return false;
            let changed = false;

            const hydrate = (player) => {
                if (!player?.id || String(player.img || '').trim()) return;
                const resolved = getKnownTransferPlayerImage({
                    playerId: player.id,
                    playerName: player.name,
                    playerImg: ''
                });
                if (!resolved) return;
                player.img = resolved;
                changed = true;
            };

            (league.teams || []).forEach(team => {
                (team.players || []).forEach(hydrate);
            });
            ensureLeagueFreeAgents(league).forEach(hydrate);

            return changed;
        }


        function getAllTransferPlayers() {
            const playersById = new Map();

            (appState.teams || []).forEach(team => {
                (team.players || []).forEach(player => {
                    if (!player?.id) return;
                    playersById.set(player.id, {
                        id: player.id,
                        name: player.name || 'Jugador',
                        img: player.img || '',
                        teamId: team.id,
                        teamName: team.name
                    });
                });
            });

            ensureLeagueFreeAgents(appState).forEach(player => {
                if (!player?.id) return;
                playersById.set(player.id, {
                    id: player.id,
                    name: player.name || 'Jugador',
                    img: player.img || '',
                    teamId: FREE_AGENT_TEAM_ID,
                    teamName: 'AGENTE LIBRE'
                });
            });

            return [...playersById.values()].sort((a, b) => a.name.localeCompare(b.name, 'es'));
        }

        function normalizeTransferFilterText(value = '') {
            return String(value || '')
                .normalize('NFD')
                .replace(/[\u0300-\u036f]/g, '')
                .toLowerCase()
                .trim();
        }

        function getTransferPlayerTeamFilterOptions() {
            return [
                { id: 'all', name: 'Todos los equipos' },
                { id: FREE_AGENT_TEAM_ID, name: 'AGENTE LIBRE' },
                ...(appState?.teams || [])
                    .map(team => ({ id: team.id, name: team.name || 'Equipo' }))
                    .sort((a, b) => a.name.localeCompare(b.name, 'es'))
            ];
        }

        function populateTransferPlayerTeamFilter() {
            const filter = document.getElementById('transfer-player-team-filter');
            if (!filter) return;

            const previous = filter.value || 'all';
            const options = getTransferPlayerTeamFilterOptions();
            const signature = JSON.stringify(options.map(option => [option.id, option.name]));

            if (filter.dataset.optionsSignature !== signature) {
                filter.innerHTML = options.map(option =>
                    `<option value="${escapeTransferText(option.id)}">${escapeTransferText(option.name)}</option>`
                ).join('');
                filter.dataset.optionsSignature = signature;
            }

            filter.value = options.some(option => option.id === previous) ? previous : 'all';
        }

        function getFilteredTransferPlayers() {
            const teamFilter = document.getElementById('transfer-player-team-filter')?.value || 'all';
            const query = normalizeTransferFilterText(
                document.getElementById('transfer-player-search')?.value || ''
            );

            return getAllTransferPlayers().filter(player => {
                const matchesTeam = teamFilter === 'all' || player.teamId === teamFilter;
                if (!matchesTeam) return false;

                if (!query) return true;

                const haystack = normalizeTransferFilterText(
                    `${player.name || ''} ${player.teamName || ''}`
                );
                return haystack.includes(query);
            });
        }

        function refreshTransferPlayerSelect({ preserveSelection = true, forcePlayerId = '' } = {}) {
            const playerSelect = document.getElementById('transfer-player-select');
            if (!playerSelect) return;

            const current = forcePlayerId || (preserveSelection ? playerSelect.value : '');
            const players = getFilteredTransferPlayers();

            playerSelect.innerHTML = `<option value="">Jugador personalizado</option>` + players.map(player =>
                `<option value="${escapeTransferText(player.id)}">${escapeTransferText(player.name)} · ${escapeTransferText(player.teamName)}</option>`
            ).join('');

            if (current && players.some(player => player.id === current)) {
                playerSelect.value = current;
            } else {
                playerSelect.value = '';
            }

            const count = document.getElementById('transfer-player-filter-count');
            if (count) {
                count.textContent = `${players.length} ${players.length === 1 ? 'jugador' : 'jugadores'}`;
            }
        }

        window.filterTransferPlayers = function() {
            refreshTransferPlayerSelect({ preserveSelection: true });
        };

        window.clearTransferPlayerFilters = function() {
            const teamFilter = document.getElementById('transfer-player-team-filter');
            const search = document.getElementById('transfer-player-search');

            if (teamFilter) teamFilter.value = 'all';
            if (search) search.value = '';

            refreshTransferPlayerSelect({ preserveSelection: true });
        };

        function revealTransferPlayerInFilters(playerId) {
            const player = getAllTransferPlayers().find(item => item.id === playerId);
            const teamFilter = document.getElementById('transfer-player-team-filter');
            const search = document.getElementById('transfer-player-search');

            if (search) search.value = '';

            if (teamFilter) {
                const validTeamId = player?.teamId || 'all';
                teamFilter.value = [...teamFilter.options].some(option => option.value === validTeamId)
                    ? validTeamId
                    : 'all';
            }

            refreshTransferPlayerSelect({
                preserveSelection: false,
                forcePlayerId: playerId
            });
        }

        function transferPlaceholder(size = 64, text = 'J') {
            return `https://placehold.co/${size}x${size}/e2e8f0/64748b?text=${encodeURIComponent(text)}`;
        }

        function formatTransferRelativeTime(value) {
            const time = new Date(value).getTime();
            if (!Number.isFinite(time)) return 'recién';
            let diff = Date.now() - time;
            if (diff < 0) diff = 0;
            const minutes = Math.floor(diff / 60000);
            const hours = Math.floor(diff / 3600000);
            const days = Math.floor(diff / 86400000);
            if (minutes < 1) return 'ahora';
            if (minutes < 60) return `hace ${minutes}m`;
            if (hours < 24) return `hace ${hours}h`;
            if (days < 7) return `hace ${days}d`;
            return new Date(time).toLocaleDateString('es-ES', { day: '2-digit', month: 'short' });
        }

        function toTransferDatetimeLocal(value) {
            const date = value ? new Date(value) : new Date();
            const safeDate = Number.isFinite(date.getTime()) ? date : new Date();
            const local = new Date(safeDate.getTime() - safeDate.getTimezoneOffset() * 60000);
            return local.toISOString().slice(0, 16);
        }

        function populateTransferEditorOptions() {
            const playerSelect = document.getElementById('transfer-player-select');
            const fromSelect = document.getElementById('transfer-from-team');
            const toSelect = document.getElementById('transfer-to-team');
            if (!playerSelect || !fromSelect || !toSelect) return;

            const previousPlayer = playerSelect.value;
            const previousFrom = fromSelect.value;
            const previousTo = toSelect.value;

            populateTransferPlayerTeamFilter();

            const teamOptions = `<option value="">Seleccionar equipo</option>` + (appState.teams || []).map(team =>
                `<option value="${escapeTransferText(team.id)}">${escapeTransferText(team.name)}</option>`
            ).join('');

            fromSelect.innerHTML =
                `<option value="">Seleccionar equipo</option>` +
                `<option value="${FREE_AGENT_TEAM_ID}">AGENTE LIBRE</option>` +
                (appState.teams || []).map(team =>
                    `<option value="${escapeTransferText(team.id)}">${escapeTransferText(team.name)}</option>`
                ).join('');

            toSelect.innerHTML =
                `<option value="">Seleccionar equipo</option>` +
                `<option value="${FREE_AGENT_TEAM_ID}">AGENTE LIBRE</option>` +
                (appState.teams || []).map(team =>
                    `<option value="${escapeTransferText(team.id)}">${escapeTransferText(team.name)}</option>`
                ).join('');

            refreshTransferPlayerSelect({
                preserveSelection: true,
                forcePlayerId: previousPlayer
            });

            if (
                previousFrom === FREE_AGENT_TEAM_ID ||
                (appState.teams || []).some(team => team.id === previousFrom)
            ) {
                fromSelect.value = previousFrom;
            }

            if (
                previousTo === FREE_AGENT_TEAM_ID ||
                (appState.teams || []).some(team => team.id === previousTo)
            ) {
                toSelect.value = previousTo;
            }
        }


        window.onTransferImageUrlInput = function(value) {
            if (value) pendingTransferImageData = '';
            window.previewTransferPhoto(value);
        };

        window.previewTransferPhoto = function(value) {
            const preview = document.getElementById('transfer-photo-preview');
            if (!preview) return;
            const name = document.getElementById('transfer-player-name')?.value?.trim() || 'Jugador';
            preview.src = value || pendingTransferImageData || transferPlaceholder(160, name.slice(0, 2).toUpperCase());
            preview.onerror = () => {
                preview.onerror = null;
                preview.src = transferPlaceholder(160, '?');
            };
        };

        window.onTransferPlayerChange = function(playerId) {
            if (!playerId) return;

            const player = getAllTransferPlayers().find(p => p.id === playerId);
            if (!player) return;

            const nameInput = document.getElementById('transfer-player-name');
            const imgInput = document.getElementById('transfer-player-img');
            const fromSelect = document.getElementById('transfer-from-team');
            const toSelect = document.getElementById('transfer-to-team');

            if (nameInput) nameInput.value = player.name;
            if (imgInput) imgInput.value = player.img || '';
            if (fromSelect) fromSelect.value = player.teamId || '';

            // Si por casualidad el destino era el mismo club del jugador,
            // limpiarlo para evitar un traspaso inválido.
            if (toSelect && toSelect.value === player.teamId) {
                toSelect.value = '';
            }

            pendingTransferImageData = '';
            window.previewTransferPhoto(player.img || '');
        };

        function readAndCompressTransferPhoto(file) {
            return new Promise((resolve, reject) => {
                const reader = new FileReader();
                reader.onerror = () => reject(new Error('No se pudo leer la foto'));
                reader.onload = () => {
                    const image = new Image();
                    image.onerror = () => reject(new Error('La imagen no es válida'));
                    image.onload = () => {
                        const max = 320;
                        const scale = Math.min(1, max / Math.max(image.width, image.height));
                        const canvas = document.createElement('canvas');
                        canvas.width = Math.max(1, Math.round(image.width * scale));
                        canvas.height = Math.max(1, Math.round(image.height * scale));
                        const ctx = canvas.getContext('2d');
                        ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
                        resolve(canvas.toDataURL('image/jpeg', 0.84));
                    };
                    image.src = reader.result;
                };
                reader.readAsDataURL(file);
            });
        }

        window.handleTransferPhotoFile = async function(event) {
            const file = event.target.files?.[0];
            event.target.value = '';
            if (!file) return;
            if (!file.type.startsWith('image/')) return showToast('Selecciona una imagen válida');
            try {
                pendingTransferImageData = await readAndCompressTransferPhoto(file);
                const input = document.getElementById('transfer-player-img');
                if (input) input.value = '';
                window.previewTransferPhoto(pendingTransferImageData);
            } catch (error) {
                console.error(error);
                showToast(error.message || 'No se pudo procesar la foto');
            }
        };

        window.clearTransferForm = function() {
            editingTransferId = null;
            pendingTransferImageData = '';
            populateTransferEditorOptions();
            const playerSelect = document.getElementById('transfer-player-select');
            const nameInput = document.getElementById('transfer-player-name');
            const imgInput = document.getElementById('transfer-player-img');
            const fromSelect = document.getElementById('transfer-from-team');
            const toSelect = document.getElementById('transfer-to-team');
            const feeInput = document.getElementById('transfer-fee');
            const dateInput = document.getElementById('transfer-announced-at');
            if (playerSelect) playerSelect.value = '';
            if (nameInput) nameInput.value = '';
            if (imgInput) imgInput.value = '';
            if (fromSelect) fromSelect.value = '';
            if (toSelect) toSelect.value = '';
            if (feeInput) feeInput.value = '';
            if (dateInput) dateInput.value = toTransferDatetimeLocal(new Date().toISOString());
            const saveBtn = document.getElementById('transfer-save-btn');
            const cancelBtn = document.getElementById('transfer-cancel-btn');
            if (saveBtn) saveBtn.innerHTML = '<i class="fa-solid fa-plus mr-1"></i> Añadir traspaso';
            if (cancelBtn) cancelBtn.classList.add('hidden');
            window.previewTransferPhoto('');
        };

        function syncPlayerRosterFromTransfer(transfer) {
            return applyTransferDestinationToRoster(appState, transfer);
        }

        window.saveTransfer = async function() {
            if (!adminActionAllowed()) return;
            if (!appState) return showToast('No hay una temporada activa');

            const playerId = document.getElementById('transfer-player-select')?.value || '';
            const playerName = document.getElementById('transfer-player-name')?.value?.trim() || '';
            const imageUrl = document.getElementById('transfer-player-img')?.value?.trim() || '';
            const fromTeamId = document.getElementById('transfer-from-team')?.value || '';
            const toTeamId = document.getElementById('transfer-to-team')?.value || '';
            const fee = document.getElementById('transfer-fee')?.value?.trim() || '';
            const announcedLocal = document.getElementById('transfer-announced-at')?.value || '';

            if (!playerName) return showToast('Escribe el nombre del jugador');
            if (!fromTeamId || !toTeamId) return showToast('Selecciona equipo de origen y destino');
            if (fromTeamId === toTeamId) return showToast('El equipo de origen y destino deben ser diferentes');

            if (toTeamId !== FREE_AGENT_TEAM_ID && !(appState.teams || []).some(team => team.id === toTeamId)) {
                return showToast('El equipo de destino ya no existe en esta temporada');
            }

            if (playerId) {
                const currentPlayer = getAllTransferPlayers().find(player => player.id === playerId);
                if (!currentPlayer) {
                    return showToast('No se encontró al jugador en ninguna plantilla ni en Agente Libre');
                }
            }

            const announcedDate = announcedLocal ? new Date(announcedLocal) : new Date();

            // IMPORTANTE: resolver primero si estamos editando un traspaso.
            // Antes existingIndex se usaba antes de declararse y provocaba un
            // ReferenceError que detenía por completo "Añadir traspaso".
            const existingIndex = (appState.transfers || []).findIndex(t => t.id === editingTransferId);
            const existing = existingIndex >= 0 ? appState.transfers[existingIndex] : null;

            const selectedPlayer = getAllTransferPlayers().find(p => p.id === playerId);
            const existingTransferForPhoto = existing;
            const playerImg =
                pendingTransferImageData ||
                imageUrl ||
                selectedPlayer?.img ||
                getKnownTransferPlayerImage(existingTransferForPhoto) ||
                '';
            const transfer = {
                id: existing?.id || makeId('transfer'),
                playerId,
                playerName,
                playerImg,
                fromTeamId,
                toTeamId,
                fee,
                financeAmount: Math.max(0, parseFinanceNumber(fee)),
                announcedAt: Number.isFinite(announcedDate.getTime()) ? announcedDate.toISOString() : new Date().toISOString(),
                createdAt: existing?.createdAt || new Date().toISOString()
            };

            if (!Array.isArray(appState.transfers)) appState.transfers = [];

            // Primero resolvemos/aseguramos el ID del jugador.
            const preliminarySync = syncPlayerRosterFromTransfer(transfer);

            if (existingIndex >= 0) appState.transfers[existingIndex] = transfer;
            else appState.transfers.unshift(transfer);

            // El club actual siempre lo decide el movimiento MÁS RECIENTE.
            // Esto evita que editar un traspaso histórico desplace al jugador.
            const rosterSync = reconcilePlayerRosterFromLatestTransfer(
                appState,
                transfer.playerId,
                transfer.playerName
            );
            const effectiveRosterSync = rosterSync.moved ? rosterSync : preliminarySync;

            // Cobra el fichaje al club comprador. Editar el traspaso ajusta la
            // transacción existente en vez de volver a cobrarla.
            syncTransferFinanceImpact(transfer);

            await saveToSupabase();
            showToast(
                effectiveRosterSync.moved
                    ? (
                        effectiveRosterSync.freeAgent
                            ? (existingIndex >= 0 ? 'Traspaso actualizado: jugador quedó como agente libre' : 'Traspaso añadido: jugador quedó como agente libre')
                            : (
                                fromTeamId === FREE_AGENT_TEAM_ID
                                    ? (existingIndex >= 0 ? 'Traspaso actualizado: jugador fichado desde Agente Libre' : 'Fichaje realizado: jugador salió de Agente Libre y pasó al nuevo equipo')
                                    : (existingIndex >= 0 ? 'Traspaso actualizado y plantilla sincronizada' : 'Traspaso añadido y jugador movido al nuevo equipo')
                            )
                    )
                    : (existingIndex >= 0 ? 'Traspaso actualizado' : 'Traspaso añadido')
            );
            window.clearTransferForm();
            renderAll();
        };

        window.editTransfer = function(transferId) {
            const transfer = (appState.transfers || []).find(t => t.id === transferId);
            if (!transfer) return;
            editingTransferId = transferId;
            const resolvedTransferImg = getKnownTransferPlayerImage(transfer);
            pendingTransferImageData = resolvedTransferImg?.startsWith('data:image/') ? resolvedTransferImg : '';
            populateTransferEditorOptions();

            if (transfer.playerId) {
                revealTransferPlayerInFilters(transfer.playerId);
            }

            const playerSelect = document.getElementById('transfer-player-select');
            const nameInput = document.getElementById('transfer-player-name');
            const imgInput = document.getElementById('transfer-player-img');
            const fromSelect = document.getElementById('transfer-from-team');
            const toSelect = document.getElementById('transfer-to-team');
            const feeInput = document.getElementById('transfer-fee');
            const dateInput = document.getElementById('transfer-announced-at');
            if (playerSelect) playerSelect.value = getAllTransferPlayers().some(p => p.id === transfer.playerId) ? transfer.playerId : '';
            if (nameInput) nameInput.value = transfer.playerName || '';
            if (imgInput) imgInput.value = resolvedTransferImg?.startsWith('data:image/') ? '' : (resolvedTransferImg || '');
            if (fromSelect) fromSelect.value = transfer.fromTeamId || '';
            if (toSelect) toSelect.value = transfer.toTeamId || '';
            if (feeInput) feeInput.value = transfer.fee ?? transfer.amount ?? '';
            if (dateInput) dateInput.value = toTransferDatetimeLocal(transfer.announcedAt);

            const saveBtn = document.getElementById('transfer-save-btn');
            const cancelBtn = document.getElementById('transfer-cancel-btn');
            if (saveBtn) saveBtn.innerHTML = '<i class="fa-solid fa-floppy-disk mr-1"></i> Guardar cambios';
            if (cancelBtn) cancelBtn.classList.remove('hidden');
            window.previewTransferPhoto(resolvedTransferImg || '');
            document.getElementById('transfer-editor')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        };

        window.deleteTransfer = async function(transferId) {
            const transfer = (appState.transfers || []).find(t => t.id === transferId);
            if (!transfer) return;
            if (!confirm(`¿Eliminar el traspaso de ${transfer.playerName}?`)) return;

            appState.transfers = appState.transfers.filter(t => t.id !== transferId);
            removeFinanceTransaction(`transfer-buy:${transferId}`);

            const fallbackDestination = transfer.fromTeamId
                ? {
                    ...transfer,
                    id: `undo_${transfer.id}`,
                    toTeamId: transfer.fromTeamId,
                    fromTeamId: transfer.toTeamId
                }
                : null;

            reconcilePlayerRosterFromLatestTransfer(
                appState,
                transfer.playerId,
                transfer.playerName,
                fallbackDestination
            );

            if (editingTransferId === transferId) window.clearTransferForm();
            await saveToSupabase();
            renderAll();
            showToast('Traspaso eliminado y plantilla actualizada');
        };

        function renderTransfers() {
            const grid = document.getElementById('transfers-grid');
            const empty = document.getElementById('transfers-empty');
            if (!grid || !empty || !appState) return;
            populateTransferEditorOptions();
            if (!document.getElementById('transfer-announced-at')?.value && !editingTransferId) {
                const dateInput = document.getElementById('transfer-announced-at');
                if (dateInput) dateInput.value = toTransferDatetimeLocal(new Date().toISOString());
            }

            const transfers = [...(appState.transfers || [])].sort((a, b) => new Date(b.announcedAt) - new Date(a.announcedAt));
            empty.classList.toggle('hidden', transfers.length !== 0);
            grid.innerHTML = transfers.map(transfer => {
                const fromTeam = transfer.fromTeamId === FREE_AGENT_TEAM_ID
                    ? { name: 'AGENTE LIBRE', logo: transferPlaceholder(64, 'AL') }
                    : ((appState.teams || []).find(t => t.id === transfer.fromTeamId) || { name: 'Origen', logo: '' });
                const toTeam = transfer.toTeamId === FREE_AGENT_TEAM_ID
                    ? { name: 'AGENTE LIBRE', logo: transferPlaceholder(64, 'AL') }
                    : ((appState.teams || []).find(t => t.id === transfer.toTeamId) || { name: 'Destino', logo: '' });
                const playerName = transfer.playerName || 'Jugador';
                const playerImg = getKnownTransferPlayerImage(transfer) || transferPlaceholder(100, playerName.slice(0, 2).toUpperCase());
                const fromLogo = fromTeam.logo || transferPlaceholder(64, fromTeam.name.slice(0, 2).toUpperCase());
                const toLogo = toTeam.logo || transferPlaceholder(64, toTeam.name.slice(0, 2).toUpperCase());
                return `
                    <div class="transfer-card p-3 flex items-center gap-3 relative group">
                        <img src="${escapeTransferText(playerImg)}" referrerpolicy="no-referrer" loading="lazy" decoding="async" class="transfer-avatar" alt="${escapeTransferText(playerName)}" onerror="this.onerror=null;this.src='https://placehold.co/100x100/e2e8f0/64748b?text=?'">
                        <div class="min-w-0 flex-1">
                            <div class="font-semibold text-slate-700 truncate pr-12">${escapeTransferText(playerName)}</div>
                            <div class="mt-1 flex flex-wrap items-center gap-1.5">
                                <span class="transfer-time-badge"><span class="transfer-time-dot"></span>${escapeTransferText(formatTransferRelativeTime(transfer.announcedAt))}</span>
                                ${transfer.fee ? `<span class="transfer-fee-badge"><i class="fa-solid fa-money-bill-transfer"></i>${escapeTransferText(String(transfer.fee))}</span>` : ''}
                            </div>
                        </div>
                        <div class="flex items-center gap-2 sm:gap-3 shrink-0 pr-1">
                            <div class="flex flex-col items-center w-[62px]">
                                <img src="${escapeTransferText(fromLogo)}" referrerpolicy="no-referrer" loading="lazy" decoding="async" class="transfer-team-logo" title="${escapeTransferText(fromTeam.name)}" onerror="this.src='https://placehold.co/64x64/e2e8f0/64748b?text=?'">
                                <span class="text-[9px] text-slate-400 mt-1 max-w-[62px] truncate">${escapeTransferText(fromTeam.name)}</span>
                            </div>
                            <i class="fa-solid fa-arrow-right-long text-slate-800 text-lg"></i>
                            <div class="flex flex-col items-center w-[62px]">
                                <img src="${escapeTransferText(toLogo)}" referrerpolicy="no-referrer" loading="lazy" decoding="async" class="transfer-team-logo" title="${escapeTransferText(toTeam.name)}" onerror="this.src='https://placehold.co/64x64/e2e8f0/64748b?text=?'">
                                <span class="text-[9px] text-slate-400 mt-1 max-w-[62px] truncate">${escapeTransferText(toTeam.name)}</span>
                            </div>
                        </div>
                        <div class="absolute top-2 right-2 flex gap-1 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                            <button onclick="editTransfer('${escapeTransferText(transfer.id)}')" class="w-7 h-7 rounded-full bg-indigo-50 hover:bg-indigo-100 text-indigo-600 flex items-center justify-center" title="Editar"><i class="fa-solid fa-pen text-[11px]"></i></button>
                            <button onclick="deleteTransfer('${escapeTransferText(transfer.id)}')" class="w-7 h-7 rounded-full bg-red-50 hover:bg-red-100 text-red-600 flex items-center justify-center" title="Eliminar"><i class="fa-solid fa-trash text-[11px]"></i></button>
                        </div>
                    </div>`;
            }).join('');
        }

        // --- PREMIOS / PALMARÉS DE JUGADORES ---
        let currentAwardsPlayerId = '';
        let editingAwardId = null;
        let pendingAwardImageData = '';

        function getAwardsStore() {
            if (!rootState) return {};
            if (!rootState.playerAwards || typeof rootState.playerAwards !== 'object' || Array.isArray(rootState.playerAwards)) {
                rootState.playerAwards = {};
            }
            return rootState.playerAwards;
        }

        function getAllAwardsPlayers() {
            const playersById = new Map();
            const leagues = [...(rootState?.leagues || [])].sort((a, b) => new Date(a.createdAt || 0) - new Date(b.createdAt || 0));

            const registerLeaguePlayers = (league) => {
                (league?.teams || []).forEach(team => {
                    (team.players || []).forEach(player => {
                        if (!player?.id) return;
                        playersById.set(player.id, {
                            id: player.id,
                            name: player.name || 'Jugador',
                            num: player.num || '',
                            img: player.img || '',
                            teamId: team.id,
                            teamName: team.name || 'Equipo',
                            teamLogo: team.logo || '',
                            leagueId: league?.id || ''
                        });
                    });
                });

                // Se registra DESPUÉS de los clubes para que, ante datos antiguos
                // duplicados, AGENTE LIBRE sea el estado actual que prevalece.
                ensureLeagueFreeAgents(league).forEach(player => {
                    if (!player?.id) return;
                    playersById.set(player.id, {
                        id: player.id,
                        name: player.name || 'Jugador',
                        num: player.num || '',
                        img: player.img || '',
                        teamId: FREE_AGENT_TEAM_ID,
                        teamName: 'AGENTE LIBRE',
                        teamLogo: transferPlaceholder(48, 'AL'),
                        leagueId: league?.id || ''
                    });
                });
            };

            leagues.forEach(registerLeaguePlayers);
            // La liga activa manda para nombre, foto, dorsal y club actual.
            registerLeaguePlayers(appState);

            const players = [...playersById.values()].map(player => ({
                ...player,
                img: getKnownTransferPlayerImage({
                    playerId: player.id,
                    playerName: player.name,
                    playerImg: player.img
                }) || player.img || ''
            }));

            return players.sort((a, b) => a.name.localeCompare(b.name, 'es'));
        }

        function getPlayerProfilesStore() {
            if (!rootState) return {};
            if (!rootState.playerProfiles || typeof rootState.playerProfiles !== 'object' || Array.isArray(rootState.playerProfiles)) {
                rootState.playerProfiles = {};
            }
            return rootState.playerProfiles;
        }

        function awardsEmptyStats() {
            return {
                appearances: 0,
                goals: 0,
                assists: 0,
                yellows: 0,
                reds: 0,
                ratingSum: 0,
                ratingCount: 0,
                goalkeeperAppearances: 0,
                cleanSheets: 0
            };
        }

        function awardsAddStats(target, source) {
            [
                'appearances',
                'goals',
                'assists',
                'yellows',
                'reds',
                'ratingSum',
                'ratingCount',
                'goalkeeperAppearances',
                'cleanSheets'
            ].forEach(key => {
                target[key] = (target[key] || 0) + (source?.[key] || 0);
            });
            return target;
        }

        function awardsIsGoalkeeperEntry(entry) {
            if (!entry) return false;
            const position = String(entry.pos ?? '').trim().toUpperCase();
            return position === 'POR' || position === '1';
        }

        function awardsScoreIsZero(value) {
            if (value === null || value === undefined || value === '') return false;
            const parsed = Number(value);
            return Number.isFinite(parsed) && parsed === 0;
        }

        function awardsCompletedScore(value) {
            return value !== null && value !== undefined && value !== '' && Number.isFinite(Number(value));
        }

        function awardsLineupStats(lineup, playerId, target, options = {}) {
            if (!Array.isArray(lineup)) return;
            const entry = lineup.find(item => item?.id === playerId);
            if (!entry) return;

            target.appearances += 1;
            target.goals += parseInt(entry.goals, 10) || 0;
            target.assists += parseInt(entry.assists, 10) || 0;
            target.yellows += parseInt(entry.yellows, 10) || 0;
            target.reds += parseInt(entry.reds, 10) || 0;

            if (awardsIsGoalkeeperEntry(entry)) {
                target.goalkeeperAppearances += 1;
                target.cleanSheets += Math.max(0, parseInt(options.cleanSheetCount, 10) || 0);
            }

            const rating = parseFloat(entry.rating);
            if (Number.isFinite(rating) && rating > 0) {
                target.ratingSum += rating;
                target.ratingCount += 1;
            }
        }

        function awardsStatsFromMatches(matches, playerId) {
            const stats = awardsEmptyStats();

            (matches || []).forEach(match => {
                if (!match || typeof match !== 'object') return;

                const homeCleanSheet =
                    awardsCompletedScore(match.homeGoals) &&
                    awardsCompletedScore(match.awayGoals) &&
                    awardsScoreIsZero(match.awayGoals) ? 1 : 0;

                const awayCleanSheet =
                    awardsCompletedScore(match.homeGoals) &&
                    awardsCompletedScore(match.awayGoals) &&
                    awardsScoreIsZero(match.homeGoals) ? 1 : 0;

                awardsLineupStats(match.lineupHome, playerId, stats, {
                    cleanSheetCount: homeCleanSheet
                });
                awardsLineupStats(match.lineupAway, playerId, stats, {
                    cleanSheetCount: awayCleanSheet
                });
            });

            return stats;
        }

        function awardsBracketCleanSheets(match, side) {
            if (!match || typeof match !== 'object') return 0;

            const isTwoLegged = match.hScoreIda !== undefined || match.aScoreIda !== undefined ||
                match.hScoreVuelta !== undefined || match.aScoreVuelta !== undefined;

            if (isTwoLegged) {
                const opponentScores = side === 'home'
                    ? [match.aScoreIda, match.aScoreVuelta]
                    : [match.hScoreIda, match.hScoreVuelta];

                return opponentScores.reduce((count, score) => {
                    return count + (awardsCompletedScore(score) && awardsScoreIsZero(score) ? 1 : 0);
                }, 0);
            }

            const ownScore = side === 'home' ? match.hScore : match.aScore;
            const opponentScore = side === 'home' ? match.aScore : match.hScore;

            if (!awardsCompletedScore(ownScore) || !awardsCompletedScore(opponentScore)) return 0;
            return awardsScoreIsZero(opponentScore) ? 1 : 0;
        }

        function awardsStatsFromBracket(bracket, playerId) {
            const stats = awardsEmptyStats();
            if (!bracket || typeof bracket !== 'object') return stats;

            Object.values(bracket).forEach(match => {
                if (!match || typeof match !== 'object' || !match.id) return;

                awardsLineupStats(match.lineupHome, playerId, stats, {
                    cleanSheetCount: awardsBracketCleanSheets(match, 'home')
                });
                awardsLineupStats(match.lineupAway, playerId, stats, {
                    cleanSheetCount: awardsBracketCleanSheets(match, 'away')
                });
            });

            return stats;
        }

        function awardsStatsHasData(stats) {
            return ['appearances', 'goals', 'assists', 'yellows', 'reds', 'ratingCount'].some(key => (stats?.[key] || 0) > 0);
        }

        function awardsStatsAverage(stats) {
            return (stats?.ratingCount || 0) > 0 ? (stats.ratingSum / stats.ratingCount) : 0;
        }

        function awardsStatsAverageDisplay(stats) {
            const average = awardsStatsAverage(stats);
            return average > 0 ? average.toFixed(2) : '—';
        }

        function getAwardsPlayerSeasonStats(playerId) {
            const seasons = [];
            const overall = awardsEmptyStats();
            const leagues = [...(rootState?.leagues || [])].sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));

            leagues.forEach(league => {
                const rosterTeam = (league.teams || []).find(team => (team.players || []).some(player => player.id === playerId));
                const isFreeAgentNow = ensureLeagueFreeAgents(league).some(player => player.id === playerId);
                const playerTransfer = (league.transfers || []).some(transfer => transfer.playerId === playerId);
                const competitions = [];

                const domesticCompetitions = Array.isArray(league.domesticLeagues) && league.domesticLeagues.length
                    ? league.domesticLeagues
                    : [{
                        id: 'liga1',
                        name: 'Liga 1',
                        teamIds: (league.teams || []).map(team => team.id),
                        matches: league.matches || []
                    }];

                domesticCompetitions.forEach(domestic => {
                    const domesticStats = awardsStatsFromMatches(domestic.matches || [], playerId);
                    const playerTeam = (league.teams || []).find(team => (team.players || []).some(player => player.id === playerId));
                    const playerBelongsToDomestic = !!playerTeam && (domestic.teamIds || []).includes(playerTeam.id);

                    if (playerBelongsToDomestic || awardsStatsHasData(domesticStats)) {
                        competitions.push({
                            name: domestic.name || (domestic.id === 'liga2' ? 'Liga 2' : 'Liga 1'),
                            stats: domesticStats
                        });
                    }
                });

                const editions = Array.isArray(league.bracketEditions) && league.bracketEditions.length
                    ? league.bracketEditions
                    : (league.bracket ? [{ name: 'Eliminatoria', data: league.bracket }] : []);

                editions.forEach((edition, index) => {
                    const editionStats = awardsStatsFromBracket(edition?.data || {}, playerId);
                    if (awardsStatsHasData(editionStats)) {
                        competitions.push({
                            name: edition?.name || `Eliminatoria ${index + 1}`,
                            stats: editionStats
                        });
                    }
                });

                const seasonTotal = awardsEmptyStats();
                competitions.forEach(item => awardsAddStats(seasonTotal, item.stats));

                if (rosterTeam || isFreeAgentNow || playerTransfer || awardsStatsHasData(seasonTotal)) {
                    seasons.push({
                        leagueId: league.id,
                        season: league.name || 'Temporada',
                        competitions,
                        total: seasonTotal
                    });
                    awardsAddStats(overall, seasonTotal);
                }
            });

            return { seasons, overall };
        }

        function awardsTeamSnapshot(league, teamId, fallbackName = 'Equipo') {
            if (teamId === FREE_AGENT_TEAM_ID) {
                return { id: FREE_AGENT_TEAM_ID, name: 'AGENTE LIBRE', logo: transferPlaceholder(64, 'AL') };
            }
            const team = (league?.teams || []).find(item => item.id === teamId);
            return team
                ? { id: team.id, name: team.name || fallbackName, logo: team.logo || '' }
                : { id: teamId || '', name: fallbackName, logo: '' };
        }

        function getAwardsPlayerHistory(playerId, playerName = '') {
            const rows = [];
            const leagues = [...(rootState?.leagues || [])].sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
            const normalizedName = normalizeAwardsSearch(playerName);

            leagues.forEach(league => {
                const transfers = (league.transfers || []).filter(transfer => {
                    if (transfer.playerId) return transfer.playerId === playerId;
                    return normalizedName && normalizeAwardsSearch(transfer.playerName || '') === normalizedName;
                });

                if (transfers.length) {
                    transfers.forEach(transfer => {
                        rows.push({
                            type: 'transfer',
                            season: league.name || 'Temporada',
                            leagueCreatedAt: league.createdAt || '',
                            announcedAt: transfer.announcedAt || transfer.createdAt || '',
                            from: awardsTeamSnapshot(league, transfer.fromTeamId, 'Club anterior'),
                            to: awardsTeamSnapshot(league, transfer.toTeamId, 'Nuevo club'),
                            fee: transfer.fee ?? transfer.amount ?? ''
                        });
                    });
                } else {
                    const rosterTeam = (league.teams || []).find(team => (team.players || []).some(player => player.id === playerId));
                    const freeAgent = ensureLeagueFreeAgents(league).find(player => player.id === playerId);

                    if (rosterTeam || freeAgent) {
                        rows.push({
                            type: 'roster',
                            season: league.name || 'Temporada',
                            leagueCreatedAt: league.createdAt || '',
                            announcedAt: '',
                            from: null,
                            to: rosterTeam
                                ? { id: rosterTeam.id, name: rosterTeam.name || 'Equipo', logo: rosterTeam.logo || '' }
                                : { id: FREE_AGENT_TEAM_ID, name: 'AGENTE LIBRE', logo: transferPlaceholder(64, 'AL') },
                            fee: ''
                        });
                    }
                }
            });

            return rows.sort((a, b) => {
                const dateA = new Date(a.announcedAt || a.leagueCreatedAt || 0).getTime();
                const dateB = new Date(b.announcedAt || b.leagueCreatedAt || 0).getTime();
                return dateB - dateA;
            });
        }

        function formatAwardsDate(value) {
            if (!value) return '—';
            const date = new Date(value);
            if (!Number.isFinite(date.getTime())) return '—';
            return date.toLocaleDateString('es-PE', { day: '2-digit', month: '2-digit', year: 'numeric' });
        }

        function renderAwardsPlayerStats(playerId) {
            const container = document.getElementById('awards-player-stats');
            if (!container) return;

            const { seasons, overall } = getAwardsPlayerSeasonStats(playerId);
            const hasGoalkeeperHistory = (overall.goalkeeperAppearances || 0) > 0;

            const cards = [
                ['PJ', overall.appearances],
                ...(hasGoalkeeperHistory ? [['Porterías en 0', overall.cleanSheets || 0]] : []),
                ['Goles', overall.goals],
                ['Asistencias', overall.assists],
                ['Amarillas', overall.yellows],
                ['Rojas', overall.reds],
                ['Promedio', awardsStatsAverageDisplay(overall)]
            ];

            const goalkeeperCell = stats => hasGoalkeeperHistory
                ? `<td class="font-extrabold text-emerald-600">${stats.cleanSheets || 0}</td>`
                : '';

            const rows = seasons.map(item => {
                const competitionRows = item.competitions.length
                    ? item.competitions.map(comp => `<tr>
                        <td></td>
                        <td><span class="awards-stat-competition"><span class="awards-stat-competition-dot"></span>${escapeTransferText(comp.name)}</span></td>
                        <td>${comp.stats.appearances}</td>
                        ${goalkeeperCell(comp.stats)}
                        <td>${comp.stats.goals}</td>
                        <td>${comp.stats.assists}</td>
                        <td>${comp.stats.yellows}</td>
                        <td>${comp.stats.reds}</td>
                        <td class="font-extrabold text-sky-600">${awardsStatsAverageDisplay(comp.stats)}</td>
                    </tr>`).join('')
                    : `<tr>
                        <td></td>
                        <td class="text-slate-400 italic">Sin partidos registrados</td>
                        <td>0</td>
                        ${hasGoalkeeperHistory ? '<td>0</td>' : ''}
                        <td>0</td><td>0</td><td>0</td><td>0</td><td>—</td>
                    </tr>`;

                return `<tr class="awards-stat-season-row">
                        <td>${escapeTransferText(item.season)}</td>
                        <td>Total temporada</td>
                        <td>${item.total.appearances}</td>
                        ${goalkeeperCell(item.total)}
                        <td>${item.total.goals}</td>
                        <td>${item.total.assists}</td>
                        <td>${item.total.yellows}</td>
                        <td>${item.total.reds}</td>
                        <td class="font-extrabold text-sky-600">${awardsStatsAverageDisplay(item.total)}</td>
                    </tr>${competitionRows}`;
            }).join('');

            container.innerHTML = `
                <div class="awards-profile-section-title">
                    <span class="flex items-center gap-2"><i class="fa-solid fa-chart-column text-sky-500"></i> Estadísticas del jugador</span>
                    <span class="text-[10px] text-slate-400 font-bold">${seasons.length} ${seasons.length === 1 ? 'temporada' : 'temporadas'}</span>
                </div>

                <div class="awards-stat-total-grid ${hasGoalkeeperHistory ? 'awards-stat-total-grid-goalkeeper' : ''}">
                    ${cards.map(([label, value]) => `<div class="awards-stat-total">
                        <div class="awards-stat-total-label">${label}</div>
                        <div class="awards-stat-total-value">${value}</div>
                    </div>`).join('')}
                </div>

                <div class="awards-stat-table-wrap">
                    ${seasons.length ? `<table class="awards-stat-table">
                        <thead><tr>
                            <th>Temporada</th>
                            <th>Competición</th>
                            <th>PJ</th>
                            ${hasGoalkeeperHistory ? '<th>P. EN 0</th>' : ''}
                            <th>GLS</th>
                            <th>AST</th>
                            <th>TA</th>
                            <th>TR</th>
                            <th>PROM.</th>
                        </tr></thead>
                        <tbody>${rows}</tbody>
                    </table>` : '<div class="awards-stat-empty">Todavía no hay estadísticas registradas para este jugador.</div>'}
                </div>`;
        }

        function renderAwardsPlayerHistory(player) {
            const container = document.getElementById('awards-player-history');
            if (!container) return;
            const history = getAwardsPlayerHistory(player.id, player.name);

            const rows = history.map(item => {
                const fromHtml = item.from
                    ? `<div class="awards-history-club"><img src="${escapeTransferText(item.from.logo || transferPlaceholder(64, (item.from.name || 'E').slice(0,2).toUpperCase()))}" referrerpolicy="no-referrer" loading="lazy" decoding="async" class="awards-history-logo" alt="" onerror="this.style.display='none'"><span>${escapeTransferText(item.from.name)}</span></div>`
                    : `<span class="awards-roster-badge"><i class="fa-solid fa-shirt"></i> Plantilla</span>`;
                const toLogo = item.to?.logo || transferPlaceholder(64, (item.to?.name || 'E').slice(0,2).toUpperCase());
                const toHtml = `<div class="awards-history-club"><img src="${escapeTransferText(toLogo)}" referrerpolicy="no-referrer" loading="lazy" decoding="async" class="awards-history-logo" alt="" onerror="this.style.display='none'"><span>${escapeTransferText(item.to?.name || 'Equipo')}</span></div>`;
                return `<tr>
                    <td class="font-extrabold text-slate-700">${escapeTransferText(item.season)}</td>
                    <td>${item.type === 'transfer' ? escapeTransferText(formatAwardsDate(item.announcedAt)) : '—'}</td>
                    <td>${fromHtml}</td>
                    <td class="awards-history-arrow"><i class="fa-solid fa-arrow-right-long"></i></td>
                    <td>${toHtml}</td>
                    <td class="awards-history-fee">${item.fee ? escapeTransferText(String(item.fee)) : '—'}</td>
                </tr>`;
            }).join('');

            container.innerHTML = `
                <div class="awards-profile-section-title">
                    <span class="flex items-center gap-2"><i class="fa-solid fa-clock-rotate-left text-indigo-500"></i> Historial de equipos</span>
                    <span class="text-[10px] text-slate-400 font-bold">${history.length} ${history.length === 1 ? 'registro' : 'registros'}</span>
                </div>
                <div class="awards-stat-table-wrap">
                    ${history.length ? `<table class="awards-history-table">
                        <thead><tr><th>Temporada</th><th>Fecha</th><th>Último club</th><th></th><th>Nuevo club</th><th>Valor</th></tr></thead>
                        <tbody>${rows}</tbody>
                    </table>` : '<div class="awards-stat-empty">Todavía no hay historial de clubes registrado para este jugador.</div>'}
                </div>`;
        }

        window.saveAwardsMarketValue = async function() {
            if (!isAdmin) {
                showToast('Solo el administrador puede modificar el valor de mercado.');
                return;
            }
            if (!currentAwardsPlayerId) return showToast('Selecciona un jugador');
            const input = document.getElementById('awards-market-value-input');
            if (!input) return;
            const store = getPlayerProfilesStore();
            store[currentAwardsPlayerId] = {
                ...(store[currentAwardsPlayerId] || {}),
                marketValue: input.value.trim(),
                updatedAt: new Date().toISOString()
            };
            await saveToSupabase();
            renderAwards();
            showToast('Valor de mercado actualizado');
        };

        function awardPlaceholder(size = 180, text = 'Trofeo') {
            return `https://placehold.co/${size}x${Math.round(size * 1.1)}/f8fafc/94a3b8?text=${encodeURIComponent(text)}`;
        }

        function normalizeAwardsSearch(value = '') {
            return String(value || '')
                .normalize('NFD')
                .replace(/[\u0300-\u036f]/g, '')
                .toLowerCase()
                .trim();
        }

        function renderAwardsPlayerResults(query = '') {
            const results = document.getElementById('awards-player-results');
            if (!results) return;
            const players = getAllAwardsPlayers();
            const needle = normalizeAwardsSearch(query);
            const filtered = players.filter(player => {
                if (!needle) return true;
                return normalizeAwardsSearch(`${player.name} ${player.teamName} ${player.num || ''}`).includes(needle);
            });

            if (!filtered.length) {
                results.innerHTML = '<div class="px-3 py-4 text-center text-sm text-slate-400">No se encontraron jugadores.</div>';
                results.classList.remove('hidden');
                return;
            }

            results.innerHTML = filtered.slice(0, 60).map(player => {
                const initials = (player.name || 'J').split(/\s+/).map(p => p[0] || '').join('').slice(0, 2).toUpperCase();
                const playerImg = player.img || transferPlaceholder(80, initials || 'J');
                const teamLogo = player.teamLogo || transferPlaceholder(48, (player.teamName || 'E').slice(0, 2).toUpperCase());
                return `<button type="button" class="awards-player-result" data-player-id="${escapeTransferText(player.id)}" onclick="selectAwardsPlayer(this.dataset.playerId)">
                    <img src="${escapeTransferText(playerImg)}" referrerpolicy="no-referrer" loading="lazy" decoding="async" class="awards-player-result-avatar" alt="" onerror="this.onerror=null;this.src='https://placehold.co/80x80/e2e8f0/64748b?text=?'">
                    <div class="min-w-0 flex-1">
                        <div class="font-bold text-slate-800 text-sm truncate">${escapeTransferText(player.name)}</div>
                        <div class="flex items-center gap-1.5 text-[11px] text-slate-500 mt-0.5">
                            <img src="${escapeTransferText(teamLogo)}" referrerpolicy="no-referrer" loading="lazy" decoding="async" class="awards-player-result-team-logo" alt="" onerror="this.style.display='none'">
                            <span class="truncate">${escapeTransferText(player.teamName)}</span>
                            ${player.num ? `<span class="text-slate-400">#${escapeTransferText(player.num)}</span>` : ''}
                        </div>
                    </div>
                </button>`;
            }).join('');
            results.classList.remove('hidden');
        }

        window.openAwardsPlayerSearch = function() {
            const input = document.getElementById('awards-player-search');
            if (!input || input.disabled) return;
            renderAwardsPlayerResults(input.value || '');
        };

        window.filterAwardsPlayers = function(value = '') {
            renderAwardsPlayerResults(value);
        };

        window.selectAwardsPlayer = function(playerId) {
            const players = getAllAwardsPlayers();
            const player = players.find(p => p.id === playerId);
            if (!player) return;
            currentAwardsPlayerId = player.id;
            const input = document.getElementById('awards-player-search');
            if (input) input.value = player.name;
            document.getElementById('awards-player-results')?.classList.add('hidden');
            renderAwards();
        };

        window.clearAwardsPlayerSearch = function() {
            const input = document.getElementById('awards-player-search');
            if (!input || input.disabled) return;
            input.value = '';
            input.focus();
            renderAwardsPlayerResults('');
        };

        window.onAwardsPlayerChange = function(playerId) {
            window.selectAwardsPlayer(playerId);
        };

        document.addEventListener('click', event => {
            if (!event.target.closest('.awards-player-search')) {
                document.getElementById('awards-player-results')?.classList.add('hidden');
            }
        });

        function renderAwards() {
            // Reparar automáticamente trofeos de equipo creados con versiones
            // anteriores donde los jugadores sin premios no recibían su primera copa.
            repairTeamTrophyAwardsIfNeeded();

            const searchInput = document.getElementById('awards-player-search');
            const searchResults = document.getElementById('awards-player-results');
            const summary = document.getElementById('awards-player-summary');
            const grid = document.getElementById('awards-grid');
            const empty = document.getElementById('awards-empty');
            const addBtn = document.getElementById('add-award-btn');
            const statsContainer = document.getElementById('awards-player-stats');
            const historyContainer = document.getElementById('awards-player-history');
            const trophyCount = document.getElementById('awards-trophy-count');
            if (!searchInput || !summary || !grid || !empty || !addBtn || !appState) return;

            const players = getAllAwardsPlayers();
            if (!players.length) {
                currentAwardsPlayerId = '';
                searchInput.value = '';
                searchInput.placeholder = 'No hay jugadores en las plantillas';
                searchInput.disabled = true;
                searchResults?.classList.add('hidden');
                addBtn.disabled = true;
                addBtn.classList.add('opacity-50', 'cursor-not-allowed');
                summary.innerHTML = '<div class="h-full flex items-center text-sm text-slate-400">Agrega jugadores desde la sección Equipos para poder asignarles premios.</div>';
                if (statsContainer) statsContainer.innerHTML = '<div class="awards-stat-empty">No hay jugadores disponibles.</div>';
                if (historyContainer) historyContainer.innerHTML = '<div class="awards-stat-empty">No hay jugadores disponibles.</div>';
                if (trophyCount) trophyCount.textContent = '';
                grid.innerHTML = '';
                empty.classList.add('hidden');
                return;
            }

            searchInput.disabled = false;
            searchInput.placeholder = 'Escribe el nombre del jugador...';
            addBtn.disabled = false;
            addBtn.classList.remove('opacity-50', 'cursor-not-allowed');
            if (!players.some(p => p.id === currentAwardsPlayerId)) currentAwardsPlayerId = players[0].id;

            const player = players.find(p => p.id === currentAwardsPlayerId) || players[0];
            searchInput.value = player.name;
            searchResults?.classList.add('hidden');

            const initials = (player.name || 'J').split(/\s+/).map(p => p[0] || '').join('').slice(0, 2).toUpperCase();
            const playerImg = getKnownTransferPlayerImage({
                playerId: player.id,
                playerName: player.name,
                playerImg: player.img
            }) || transferPlaceholder(100, initials || 'J');
            const teamLogo = player.teamLogo || transferPlaceholder(64, (player.teamName || 'E').slice(0, 2).toUpperCase());
            const profileStore = getPlayerProfilesStore();
            const playerProfile = profileStore[player.id] || {};
            const marketValue = playerProfile.marketValue || '';
            const updatedText = playerProfile.updatedAt
                ? `Última actualización: ${formatAwardsDate(playerProfile.updatedAt)}`
                : (isAdmin ? 'Escribe el valor manualmente y guárdalo.' : 'Valor todavía no actualizado.');

            summary.innerHTML = `
                <div class="awards-player-profile">
                    <div class="awards-player-profile-main">
                        <img src="${escapeTransferText(playerImg)}" referrerpolicy="no-referrer" loading="lazy" decoding="async" class="awards-player-avatar" alt="${escapeTransferText(player.name)}" onerror="this.onerror=null;this.src='https://placehold.co/100x100/e2e8f0/64748b?text=?'">
                        <div class="min-w-0">
                            <div class="font-extrabold text-slate-800 text-lg md:text-xl truncate">${escapeTransferText(player.name)}</div>
                            <div class="flex items-center gap-2 mt-1 text-sm text-slate-500 min-w-0">
                                <img src="${escapeTransferText(teamLogo)}" referrerpolicy="no-referrer" loading="lazy" decoding="async" class="awards-player-team-logo" onerror="this.style.display='none'">
                                <span class="font-semibold truncate">${escapeTransferText(player.teamName)}</span>
                                ${player.num ? `<span class="text-xs bg-slate-200 text-slate-600 rounded px-1.5 py-0.5">#${escapeTransferText(player.num)}</span>` : ''}
                            </div>
                            <div class="mt-2 text-[10px] uppercase tracking-wider text-slate-400 font-bold">Ficha de jugador · Palmarés y trayectoria</div>
                        </div>
                    </div>
                    <div class="awards-market-card">
                        <div class="awards-market-label"><i class="fa-solid fa-tags mr-1"></i> Valor actual de mercado</div>
                        ${isAdmin ? `
                            <div class="awards-market-editor">
                                <input id="awards-market-value-input" class="awards-market-input" type="text"
                                    value="${escapeTransferText(marketValue)}"
                                    placeholder="Ej. 15,00 mill. €"
                                    onkeydown="if(event.key==='Enter'){event.preventDefault();saveAwardsMarketValue();}">
                                <button class="awards-market-save" type="button" onclick="saveAwardsMarketValue()" title="Guardar valor de mercado">
                                    <i class="fa-solid fa-floppy-disk"></i>
                                </button>
                            </div>
                        ` : `
                            <div class="mt-2">
                                <div class="text-white text-2xl font-black leading-none break-words">
                                    ${escapeTransferText(marketValue || 'Sin valor registrado')}
                                </div>
                            </div>
                        `}
                        <div class="awards-market-updated">${escapeTransferText(updatedText)}</div>
                    </div>
                </div>`;

            renderAwardsPlayerStats(player.id);
            renderAwardsPlayerHistory(player);

            const store = getAwardsStore();
            const awards = Array.isArray(store[currentAwardsPlayerId]) ? store[currentAwardsPlayerId] : [];
            const totalTrophies = awards.reduce((sum, award) => sum + Math.max(1, parseInt(award.times, 10) || 1), 0);
            if (trophyCount) {
                trophyCount.textContent = awards.length
                    ? `${awards.length} ${awards.length === 1 ? 'categoría' : 'categorías'} · ${totalTrophies} ${totalTrophies === 1 ? 'trofeo' : 'trofeos'}`
                    : 'Sin trofeos todavía';
            }

            empty.classList.toggle('hidden', awards.length !== 0);
            grid.innerHTML = awards.map(award => {
                const times = Math.max(1, parseInt(award.times, 10) || 1);
                const trophy = award.trophyImg
                    ? `<img src="${escapeTransferText(award.trophyImg)}" class="award-trophy-img" alt="${escapeTransferText(award.title)}" onerror="this.style.display='none'; this.nextElementSibling.classList.remove('hidden')">`
                    : '';
                const fallback = `<div class="${award.trophyImg ? 'hidden ' : ''}text-center text-amber-500"><i class="fa-solid fa-trophy text-5xl drop-shadow"></i><div class="text-[10px] text-slate-400 mt-2">Sin imagen</div></div>`;
                const rows = Array.isArray(award.entries) && award.entries.length
                    ? award.entries.map(entry => {
                        const miniImage = entry.iconImg || entry.image || '';
                        const miniHtml = miniImage
                            ? `<img src="${escapeTransferText(miniImage)}" class="award-entry-mini-img" alt="" onerror="this.style.display='none'; this.nextElementSibling.classList.remove('hidden')"><span class="award-entry-mini-placeholder hidden"><i class="fa-solid fa-shield-halved"></i></span>`
                            : '<span class="award-entry-mini-placeholder"><i class="fa-solid fa-shield-halved"></i></span>';
                        return `<div class="award-entry-line">
                            <div class="award-entry-season">${escapeTransferText(entry.season || '')}</div>
                            <div>${miniHtml}</div>
                            <div class="award-entry-detail">${escapeTransferText(entry.detail || '')}</div>
                        </div>`;
                    }).join('')
                    : '<div class="text-xs text-slate-400 italic py-2">Sin años o detalles añadidos.</div>';
                return `
                    <div class="award-card group">
                        <div class="award-card-header px-2.5 py-1.5 flex items-center justify-between gap-2">
                            <div class="font-extrabold uppercase tracking-tight text-sm md:text-base truncate">${times}X ${escapeTransferText(award.title || 'Premio')}</div>
                            <div class="flex items-center gap-1 shrink-0 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                                <button onclick="openAwardEditor('${escapeTransferText(award.id)}')" class="w-7 h-7 rounded bg-white/10 hover:bg-white/20 text-white flex items-center justify-center" title="Editar premio"><i class="fa-solid fa-pen text-[11px]"></i></button>
                                <button onclick="deleteAward('${escapeTransferText(award.id)}')" class="w-7 h-7 rounded bg-red-500/20 hover:bg-red-500/40 text-red-100 flex items-center justify-center" title="${award.sourceType === 'team-trophy' ? 'Quitar copa solo de este jugador' : 'Eliminar premio'}"><i class="fa-solid fa-trash text-[11px]"></i></button>
                            </div>
                        </div>
                        <div class="award-card-body">
                            <div class="award-trophy-zone">${trophy}${fallback}</div>
                            <div class="award-entries-zone">${rows}</div>
                        </div>
                    </div>`;
            }).join('');
        }

        function readAndCompressAwardTrophy(file) {
            return new Promise((resolve, reject) => {
                const reader = new FileReader();
                reader.onerror = () => reject(new Error('No se pudo leer la imagen del trofeo'));
                reader.onload = () => {
                    const image = new Image();
                    image.onerror = () => reject(new Error('La imagen del trofeo no es válida'));
                    image.onload = () => {
                        const max = 420;
                        const scale = Math.min(1, max / Math.max(image.width, image.height));
                        const canvas = document.createElement('canvas');
                        canvas.width = Math.max(1, Math.round(image.width * scale));
                        canvas.height = Math.max(1, Math.round(image.height * scale));
                        const ctx = canvas.getContext('2d');
                        ctx.clearRect(0, 0, canvas.width, canvas.height);
                        ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
                        let encoded = canvas.toDataURL('image/webp', 0.84);
                        if (!encoded.startsWith('data:image/webp')) encoded = canvas.toDataURL('image/png');
                        resolve(encoded);
                    };
                    image.src = reader.result;
                };
                reader.readAsDataURL(file);
            });
        }

        window.previewAwardTrophy = function(value = '') {
            const preview = document.getElementById('award-trophy-preview');
            if (!preview) return;
            const source = pendingAwardImageData || String(value || '').trim();
            preview.src = source || awardPlaceholder(180, 'Trofeo');
            preview.onerror = () => {
                preview.onerror = null;
                preview.src = awardPlaceholder(180, 'Trofeo');
            };
        };

        window.handleAwardTrophyFile = async function(event) {
            const file = event.target.files?.[0];
            event.target.value = '';
            if (!file) return;
            if (!file.type.startsWith('image/')) return showToast('Selecciona una imagen válida');
            try {
                pendingAwardImageData = await readAndCompressAwardTrophy(file);
                const urlInput = document.getElementById('award-trophy-url');
                if (urlInput) urlInput.value = '';
                window.previewAwardTrophy('');
            } catch (error) {
                console.error(error);
                showToast(error.message || 'No se pudo procesar la imagen');
            }
        };

        window.clearAwardTrophy = function() {
            pendingAwardImageData = '';
            const urlInput = document.getElementById('award-trophy-url');
            if (urlInput) urlInput.value = '';
            window.previewAwardTrophy('');
        };

        function readAndCompressAwardEntryImage(file) {
            return new Promise((resolve, reject) => {
                const reader = new FileReader();
                reader.onerror = () => reject(new Error('No se pudo leer la imagen pequeña'));
                reader.onload = () => {
                    const image = new Image();
                    image.onerror = () => reject(new Error('La imagen pequeña no es válida'));
                    image.onload = () => {
                        const max = 96;
                        const scale = Math.min(1, max / Math.max(image.width, image.height));
                        const canvas = document.createElement('canvas');
                        canvas.width = Math.max(1, Math.round(image.width * scale));
                        canvas.height = Math.max(1, Math.round(image.height * scale));
                        const ctx = canvas.getContext('2d');
                        ctx.clearRect(0, 0, canvas.width, canvas.height);
                        ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
                        let encoded = canvas.toDataURL('image/webp', 0.82);
                        if (!encoded.startsWith('data:image/webp')) encoded = canvas.toDataURL('image/png');
                        resolve(encoded);
                    };
                    image.src = reader.result;
                };
                reader.readAsDataURL(file);
            });
        }

        function updateAwardEntryPreview(row) {
            if (!row) return;
            const preview = row.querySelector('[data-award-entry-icon-preview]');
            if (!preview) return;
            const source = row.dataset.awardEntryImage || '';
            preview.src = source || awardPlaceholder(64, 'Img');
            preview.onerror = () => {
                preview.onerror = null;
                preview.src = awardPlaceholder(64, 'Img');
            };
        }

        window.updateAwardEntryImageUrl = function(input) {
            const row = input.closest('.award-entry-editor-row');
            if (!row) return;
            row.dataset.awardEntryImage = input.value.trim();
            updateAwardEntryPreview(row);
        };

        window.handleAwardEntryImageFile = async function(event) {
            const file = event.target.files?.[0];
            const row = event.target.closest('.award-entry-editor-row');
            event.target.value = '';
            if (!file || !row) return;
            if (!file.type.startsWith('image/')) return showToast('Selecciona una imagen válida');
            try {
                row.dataset.awardEntryImage = await readAndCompressAwardEntryImage(file);
                const urlInput = row.querySelector('[data-award-entry-icon-url]');
                if (urlInput) urlInput.value = '';
                updateAwardEntryPreview(row);
            } catch (error) {
                console.error(error);
                showToast(error.message || 'No se pudo procesar la imagen pequeña');
            }
        };

        window.clearAwardEntryImage = function(button) {
            const row = button.closest('.award-entry-editor-row');
            if (!row) return;
            row.dataset.awardEntryImage = '';
            const urlInput = row.querySelector('[data-award-entry-icon-url]');
            if (urlInput) urlInput.value = '';
            updateAwardEntryPreview(row);
        };

        window.addAwardEntryRow = function(season = '', detail = '', iconImg = '') {
            const editor = document.getElementById('award-entries-editor');
            if (!editor) return;
            const row = document.createElement('div');
            row.className = 'award-entry-editor-row';
            row.dataset.awardEntryImage = iconImg || '';
            const urlValue = String(iconImg || '').startsWith('data:image/') ? '' : (iconImg || '');
            const previewSource = iconImg || awardPlaceholder(64, 'Img');
            row.innerHTML = `
                <input data-award-entry-season type="text" value="${escapeTransferText(season)}" placeholder="Año / temporada" class="w-full bg-white border border-slate-300 text-slate-900 text-sm rounded-lg p-2 focus:ring-amber-500 focus:border-amber-500">
                <input data-award-entry-detail type="text" value="${escapeTransferText(detail)}" placeholder="Club / detalle" class="w-full bg-white border border-slate-300 text-slate-900 text-sm rounded-lg p-2 focus:ring-amber-500 focus:border-amber-500">
                <div class="award-entry-image-controls">
                    <img data-award-entry-icon-preview src="${escapeTransferText(previewSource)}" class="award-entry-image-preview" alt="Vista previa" onerror="this.src='https://placehold.co/64x64/f8fafc/94a3b8?text=Img'">
                    <div class="min-w-0 flex-1">
                        <input data-award-entry-icon-url type="text" value="${escapeTransferText(urlValue)}" placeholder="URL de imagen pequeña" oninput="updateAwardEntryImageUrl(this)" class="w-full bg-white border border-slate-300 text-slate-900 text-xs rounded-lg p-1.5 focus:ring-amber-500 focus:border-amber-500">
                        <div class="flex gap-1 mt-1">
                            <label class="cursor-pointer bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 px-2 py-1 rounded text-[10px] font-bold transition-colors">
                                <i class="fa-solid fa-upload mr-1"></i>Subir
                                <input type="file" accept="image/*" class="hidden" onchange="handleAwardEntryImageFile(event)">
                            </label>
                            <button type="button" onclick="clearAwardEntryImage(this)" class="bg-slate-100 hover:bg-slate-200 text-slate-600 border border-slate-300 px-2 py-1 rounded text-[10px] font-bold"><i class="fa-solid fa-eraser mr-1"></i>Quitar</button>
                        </div>
                    </div>
                </div>
                <button type="button" onclick="this.closest('.award-entry-editor-row').remove()" class="award-entry-editor-delete w-9 h-9 rounded-lg bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 flex items-center justify-center" title="Eliminar fila"><i class="fa-solid fa-trash text-xs"></i></button>`;
            editor.appendChild(row);
        };

        window.openAwardEditor = function(awardId = '') {
            const players = getAllAwardsPlayers();
            if (!currentAwardsPlayerId || !players.some(p => p.id === currentAwardsPlayerId)) {
                if (!players.length) return showToast('Primero agrega jugadores a las plantillas');
                currentAwardsPlayerId = players[0].id;
            }
            const player = players.find(p => p.id === currentAwardsPlayerId);
            const store = getAwardsStore();
            const awards = Array.isArray(store[currentAwardsPlayerId]) ? store[currentAwardsPlayerId] : [];
            const award = awardId ? awards.find(item => item.id === awardId) : null;

            editingAwardId = award?.id || null;
            pendingAwardImageData = award?.trophyImg?.startsWith('data:image/') ? award.trophyImg : '';
            document.getElementById('award-modal-title').textContent = award ? 'Editar premio' : 'Nuevo premio';
            document.getElementById('award-modal-player').textContent = player ? `Jugador: ${player.name}` : '';
            document.getElementById('award-title-input').value = award?.title || '';
            document.getElementById('award-times-input').value = Math.max(1, parseInt(award?.times, 10) || 1);
            document.getElementById('award-trophy-url').value = award?.trophyImg?.startsWith('data:image/') ? '' : (award?.trophyImg || '');
            const editor = document.getElementById('award-entries-editor');
            editor.innerHTML = '';
            const entries = Array.isArray(award?.entries) ? award.entries : [];
            if (entries.length) entries.forEach(entry => window.addAwardEntryRow(entry.season || '', entry.detail || '', entry.iconImg || entry.image || ''));
            else window.addAwardEntryRow('', '', '');
            window.previewAwardTrophy(award?.trophyImg || '');
            document.getElementById('award-modal').classList.add('active');
        };

        window.saveAward = async function() {
            if (!currentAwardsPlayerId) return showToast('Selecciona un jugador');
            const title = document.getElementById('award-title-input')?.value?.trim() || '';
            const times = Math.max(1, parseInt(document.getElementById('award-times-input')?.value, 10) || 1);
            const imageUrl = document.getElementById('award-trophy-url')?.value?.trim() || '';
            if (!title) return showToast('Escribe el nombre del premio');

            const entries = [...document.querySelectorAll('#award-entries-editor .award-entry-editor-row')].map(row => ({
                id: makeId('awardrow'),
                season: row.querySelector('[data-award-entry-season]')?.value?.trim() || '',
                detail: row.querySelector('[data-award-entry-detail]')?.value?.trim() || '',
                iconImg: row.dataset.awardEntryImage || row.querySelector('[data-award-entry-icon-url]')?.value?.trim() || ''
            })).filter(entry => entry.season || entry.detail || entry.iconImg);

            const store = getAwardsStore();
            if (!Array.isArray(store[currentAwardsPlayerId])) store[currentAwardsPlayerId] = [];
            const awards = store[currentAwardsPlayerId];
            const existingIndex = awards.findIndex(item => item.id === editingAwardId);
            const existing = existingIndex >= 0 ? awards[existingIndex] : null;
            const award = {
                ...(existing || {}),
                id: existing?.id || makeId('award'),
                title,
                times,
                trophyImg: pendingAwardImageData || imageUrl || '',
                createdAt: existing?.createdAt || new Date().toISOString(),
                entries
            };

            if (existingIndex >= 0) awards[existingIndex] = award;
            else awards.push(award);
            await saveToSupabase();
            document.getElementById('award-modal').classList.remove('active');
            editingAwardId = null;
            pendingAwardImageData = '';
            renderAwards();
            showToast(existingIndex >= 0 ? 'Premio actualizado' : 'Premio añadido');
        };

        window.deleteAward = async function(awardId) {
            if (!adminActionAllowed() || !currentAwardsPlayerId) return;
            const store = getAwardsStore();
            const awards = Array.isArray(store[currentAwardsPlayerId]) ? store[currentAwardsPlayerId] : [];
            const award = awards.find(item => item.id === awardId);
            if (!award) return;

            const isTeamAward = award.sourceType === 'team-trophy' && Boolean(award.sourceTeamTrophyId);
            const prompt = isTeamAward
                ? `¿Quitar “${award.title}” del palmarés de este jugador?\n\nSolo se desvinculará a este jugador: el equipo conservará su copa y los demás jugadores conservarán sus premios.`
                : `¿Eliminar el premio “${award.title}”?`;
            if (!confirm(prompt)) return;

            // El premio automático debe eliminarse desde su relación de origen
            // además de la ficha del jugador: saveToSupabase() sincroniza ambas.
            if (isTeamAward) {
                unlinkTeamTrophyAwardForPlayer(currentAwardsPlayerId, award.sourceTeamTrophyId);
            }
            store[currentAwardsPlayerId] = awards.filter(item => item.id !== awardId);

            const saved = await saveToSupabase();
            renderAwards();
            if (saved) {
                showToast(isTeamAward
                    ? 'Copa desvinculada de este jugador; el trofeo del equipo se conserva'
                    : 'Premio eliminado');
            }
        };

        window.switchTab = function(tabName) {
            document.querySelectorAll('.tab-content').forEach(el => el.classList.remove('active'));
            document.querySelectorAll('nav button').forEach(el => { el.className = "px-4 py-2 rounded-md font-medium text-sm transition-colors text-white hover:bg-emerald-600/50 whitespace-nowrap"; });
            document.getElementById(`tab-${tabName}`).classList.add('active');
            const activeBtn = document.getElementById(`tab-btn-${tabName}`);
            activeBtn.className = "px-4 py-2 rounded-md font-medium text-sm transition-colors bg-white text-emerald-700 shadow whitespace-nowrap";
            
            if(tabName === 'posiciones') renderStandings(); 
            if(tabName === 'resultados') {
                bindDomesticCompetition(appState, appState?.activeDomesticLeagueId || 'liga1');
                renderMatchdaySelect();
                renderCurrentMatchday();
            }
            if(tabName === 'eliminatoria') renderBracket();
            if(tabName === 'estadisticas') {
                renderStats();
            }
            if(tabName === 'premios') {
                renderAwards();
            }
            if(tabName === 'face2face') {
                populateFace2FaceTeams();
                renderFace2Face();
            }
            if(tabName === 'club') {
                clubMusicUserPaused = false;

                // Entrada a Página Equipo: nunca arranca muteado.
                // Se conserva el volumen que el usuario haya elegido,
                // y si nunca eligió uno, será 18%.
                clubMusicAudio.muted = false;

                renderClubPage();
                syncClubMusicForSelectedTeam({ autoplay: true, restart: true });
            } else {
                stopClubMusicForLeavingPage();
            }
            if(tabName === 'equipos') {
                renderTeamsConfig();
            }
            if(tabName === 'finanzas') {
                if (!isAdmin) {
                    switchTab('posiciones');
                    return;
                }
                renderFinances();
            }
            if(tabName === 'traspasos') {
                renderTransfers();
            }
        };

        // --- FACE TO FACE DE JUGADORES ---
        function getAllFace2FacePlayers() {
            const players = [];
            appState.teams.forEach(team => {
                (team.players || []).forEach(player => {
                    players.push({
                        id: player.id,
                        name: player.name,
                        num: player.num || '',
                        img: player.img || '',
                        teamId: team.id,
                        teamName: team.name
                    });
                });
            });
            return players.sort((a, b) => a.name.localeCompare(b.name, 'es'));
        }

        function face2FacePlayerParticipated(lineup, playerId) {
            if (!Array.isArray(lineup)) return false;
            const entry = lineup.find(p => p && p.id === playerId);
            if (!entry) return false;
            // Titulares: cualquier posición distinta de "No".
            // Suplentes: se consideran participantes cuando tienen minuto de entrada.
            return (entry.pos && entry.pos !== '0') || (entry.minute !== undefined && entry.minute !== null && entry.minute !== '');
        }

        function getFace2FaceMatches(player1Id, player2Id, phase) {
            const matches = [];

            if (!player1Id || !player2Id || player1Id === player2Id) return matches;

            // Fase regular
            if (phase === 'todos' || phase === 'liga') {
                appState.matches.forEach(match => {
                    if (match.homeGoals === null || match.awayGoals === null || match.homeGoals === '' || match.awayGoals === '') return;
                    if (!face2FacePlayerParticipated(match.lineupHome, player1Id) && !face2FacePlayerParticipated(match.lineupAway, player1Id)) return;
                    if (!face2FacePlayerParticipated(match.lineupHome, player2Id) && !face2FacePlayerParticipated(match.lineupAway, player2Id)) return;

                    const p1Home = face2FacePlayerParticipated(match.lineupHome, player1Id);
                    const p2Home = face2FacePlayerParticipated(match.lineupHome, player2Id);
                    // Para que sea un enfrentamiento real deben estar en equipos distintos.
                    if (p1Home === p2Home) return;

                    const home = appState.teams.find(t => t.id === match.homeId);
                    const away = appState.teams.find(t => t.id === match.awayId);
                    matches.push({
                        phase: 'liga',
                        label: `Fecha ${match.round}`,
                        dateOrder: match.round,
                        homeTeam: home,
                        awayTeam: away,
                        homeGoals: parseInt(match.homeGoals),
                        awayGoals: parseInt(match.awayGoals),
                        player1Home: p1Home,
                        player2Home: p2Home,
                        matchId: match.id
                    });
                });
            }

            // Fase final: cada llave con alineaciones registradas se considera un enfrentamiento.
            if ((phase === 'todos' || phase === 'eliminatoria') && appState.bracket) {
                getBracketMatchEntries(appState.bracket).forEach(({key, match, title, order}) => {
                    if (!match || !match.home || !match.away) return;
                    const p1Home = face2FacePlayerParticipated(match.lineupHome, player1Id);
                    const p1Away = face2FacePlayerParticipated(match.lineupAway, player1Id);
                    const p2Home = face2FacePlayerParticipated(match.lineupHome, player2Id);
                    const p2Away = face2FacePlayerParticipated(match.lineupAway, player2Id);
                    if (!((p1Home || p1Away) && (p2Home || p2Away))) return;
                    if (p1Home === p2Home) return;

                    const homeGoals = match.hScore;
                    const awayGoals = match.aScore;
                    if (homeGoals === null || awayGoals === null || homeGoals === '' || awayGoals === '' || homeGoals === undefined || awayGoals === undefined) return;
                    const home = appState.teams.find(t => t.id === match.home);
                    const away = appState.teams.find(t => t.id === match.away);
                    matches.push({
                        phase: 'eliminatoria',
                        label: title,
                        dateOrder: 100 + order,
                        homeTeam: home,
                        awayTeam: away,
                        homeGoals: parseInt(homeGoals),
                        awayGoals: parseInt(awayGoals),
                        player1Home: p1Home,
                        player2Home: p2Home,
                        matchId: key
                    });
                });
            }

            return matches.sort((a,b) => a.dateOrder - b.dateOrder);
        }

        function getFace2FaceClubKey(team) {
            return team?.clubKey || team?.id || '';
        }

        function getFace2FaceSelectedSeasonId() {
            const select = document.getElementById('face2face-season-select');
            return select?.value || appState?.id || '';
        }

        function populateFace2FaceSeasonOptions() {
            const select = document.getElementById('face2face-season-select');
            if (!select || !rootState?.leagues) return;

            const previous = select.value;
            const leagues = [...rootState.leagues].sort(
                (a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
            );

            select.innerHTML = `
                <option value="all">Historial completo</option>
                ${leagues.map(league =>
                    `<option value="${league.id}">${escapeTransferText(league.name || 'Temporada')}</option>`
                ).join('')}
            `;

            if (previous && (previous === 'all' || leagues.some(league => league.id === previous))) {
                select.value = previous;
            } else {
                select.value = appState?.id || leagues[0]?.id || 'all';
            }
        }

        function getFace2FaceLeagues(seasonId = getFace2FaceSelectedSeasonId()) {
            if (!rootState?.leagues) return appState ? [appState] : [];

            if (seasonId === 'all') {
                return [...rootState.leagues].sort(
                    (a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
                );
            }

            const selected = rootState.leagues.find(league => league.id === seasonId);
            return selected ? [selected] : (appState ? [appState] : []);
        }

        function getFace2FaceCatalogTeams(seasonId = getFace2FaceSelectedSeasonId()) {
            const leagues = getFace2FaceLeagues(seasonId);
            const byClub = new Map();

            // Como las ligas vienen de más reciente a más antigua, el primer
            // nombre/escudo encontrado será el que se muestra en el selector.
            leagues.forEach(league => {
                (league.teams || []).forEach(team => {
                    const clubKey = getFace2FaceClubKey(team);
                    if (!clubKey || byClub.has(clubKey)) return;
                    byClub.set(clubKey, {
                        clubKey,
                        name: team.name || 'Equipo',
                        logo: team.logo || '',
                        latestTeamId: team.id,
                        leagueId: league.id
                    });
                });
            });

            return [...byClub.values()].sort((a, b) => a.name.localeCompare(b.name, 'es'));
        }

        function resolveFace2FaceClubKey(value) {
            if (!value || !rootState?.leagues) return value || '';

            for (const league of rootState.leagues) {
                const team = (league.teams || []).find(item =>
                    item.id === value || getFace2FaceClubKey(item) === value
                );
                if (team) return getFace2FaceClubKey(team);
            }

            return value;
        }

        function getFace2FaceDisplayTeam(clubKey, seasonId = getFace2FaceSelectedSeasonId()) {
            const leagues = getFace2FaceLeagues(seasonId);
            for (const league of leagues) {
                const team = (league.teams || []).find(item => getFace2FaceClubKey(item) === clubKey);
                if (team) return team;
            }

            // Fallback global si en la temporada filtrada ya no existe.
            for (const league of (rootState?.leagues || [])) {
                const team = (league.teams || []).find(item => getFace2FaceClubKey(item) === clubKey);
                if (team) return team;
            }

            return null;
        }

        window.populateFace2FaceTeams = function() {
            const select1 = document.getElementById('face2face-team1');
            const select2 = document.getElementById('face2face-team2');
            if (!select1 || !select2) return;

            populateFace2FaceSeasonOptions();

            const seasonId = getFace2FaceSelectedSeasonId();
            const teams = getFace2FaceCatalogTeams(seasonId);

            const old1 = resolveFace2FaceClubKey(select1.value);
            const old2 = resolveFace2FaceClubKey(select2.value);

            const options = teams.map(team =>
                `<option value="${escapeTransferText(team.clubKey)}">${escapeTransferText(team.name)}</option>`
            ).join('');

            select1.innerHTML = `<option value="">-- Selecciona un equipo --</option>${options}`;
            select2.innerHTML = `<option value="">-- Selecciona un equipo --</option>${options}`;

            if (teams.some(team => team.clubKey === old1)) select1.value = old1;
            if (teams.some(team => team.clubKey === old2)) select2.value = old2;

            if (!select1.value && teams.length > 0) select1.value = teams[0].clubKey;
            if (!select2.value && teams.length > 1) {
                select2.value = teams.find(team => team.clubKey !== select1.value)?.clubKey || '';
            }
        };

        window.changeFace2FaceSeason = function() {
            populateFace2FaceTeams();
            renderFace2Face();
        };

        function getFace2FaceDomesticMatches(league) {
            if (Array.isArray(league?.domesticLeagues) && league.domesticLeagues.length) {
                return league.domesticLeagues.flatMap(competition =>
                    (competition?.matches || []).map(match => ({
                        ...match,
                        competitionName: competition?.name || 'Liga'
                    }))
                );
            }

            return (league?.matches || []).map(match => ({
                ...match,
                competitionName: 'Liga'
            }));
        }

        function getFace2FaceTeamMatches(clubKey1, clubKey2, phase, seasonId = getFace2FaceSelectedSeasonId()) {
            const matches = [];
            if (!clubKey1 || !clubKey2 || clubKey1 === clubKey2) return matches;

            const leagues = getFace2FaceLeagues(seasonId);

            leagues.forEach((league, leagueIndex) => {
                const team1 = (league.teams || []).find(team => getFace2FaceClubKey(team) === clubKey1);
                const team2 = (league.teams || []).find(team => getFace2FaceClubKey(team) === clubKey2);
                if (!team1 || !team2) return;

                const seasonName = league.name || 'Temporada';
                const seasonTimestamp = new Date(league.createdAt || 0).getTime() || 0;

                if (phase === 'todos' || phase === 'liga') {
                    getFace2FaceDomesticMatches(league).forEach(match => {
                        if (
                            match.homeGoals === null || match.awayGoals === null ||
                            match.homeGoals === '' || match.awayGoals === '' ||
                            match.homeGoals === undefined || match.awayGoals === undefined
                        ) return;

                        const isPair =
                            (match.homeId === team1.id && match.awayId === team2.id) ||
                            (match.homeId === team2.id && match.awayId === team1.id);
                        if (!isPair) return;

                        const round = Number(match.round) || 0;
                        matches.push({
                            phase: 'liga',
                            label: `${match.competitionName || 'Liga'} · Fecha ${round || '?'}`,
                            seasonName,
                            seasonId: league.id,
                            seasonTimestamp,
                            dateOrder: round,
                            homeTeam: (league.teams || []).find(t => t.id === match.homeId) || team1,
                            awayTeam: (league.teams || []).find(t => t.id === match.awayId) || team2,
                            homeGoals: parseInt(match.homeGoals, 10),
                            awayGoals: parseInt(match.awayGoals, 10),
                            team1Home: match.homeId === team1.id,
                            matchId: `${league.id}:liga:${match.id}`
                        });
                    });
                }

                if (phase === 'todos' || phase === 'eliminatoria') {
                    (league.bracketEditions || []).forEach((edition, editionIndex) => {
                        const bracket = edition?.data;
                        if (!bracket) return;

                        getBracketMatchEntries(bracket).forEach(({key, match, title, order, isTwoLegged}) => {
                            if (!match || !match.home || !match.away) return;

                            const isPair =
                                (match.home === team1.id && match.away === team2.id) ||
                                (match.home === team2.id && match.away === team1.id);
                            if (!isPair) return;

                            const competitionName = edition.name || 'Eliminatoria';
                            const pushMatch = (suffix, homeGoals, awayGoals, legOrder) => {
                                if (
                                    homeGoals === null || awayGoals === null ||
                                    homeGoals === '' || awayGoals === '' ||
                                    homeGoals === undefined || awayGoals === undefined
                                ) return;

                                matches.push({
                                    phase: 'eliminatoria',
                                    label: `${competitionName} · ${title}${suffix ? ` · ${suffix}` : ''}`,
                                    seasonName,
                                    seasonId: league.id,
                                    seasonTimestamp,
                                    dateOrder: 1000 + editionIndex * 100 + (Number(order) || 0) * 10 + legOrder,
                                    homeTeam: (league.teams || []).find(t => t.id === match.home) || team1,
                                    awayTeam: (league.teams || []).find(t => t.id === match.away) || team2,
                                    homeGoals: parseInt(homeGoals, 10),
                                    awayGoals: parseInt(awayGoals, 10),
                                    team1Home: match.home === team1.id,
                                    matchId: `${league.id}:${edition.id}:${key}:${suffix || 'single'}`
                                });
                            };

                            if (isTwoLegged || match.hScoreIda !== undefined || match.hScoreVuelta !== undefined) {
                                pushMatch('Ida', match.hScoreIda, match.aScoreIda, 1);
                                pushMatch('Vuelta', match.hScoreVuelta, match.aScoreVuelta, 2);
                            } else {
                                pushMatch('', match.hScore, match.aScore, 1);
                            }
                        });
                    });
                }
            });

            // Historial completo: temporadas nuevas primero y dentro de cada una
            // partidos más recientes primero. En una temporada concreta, conserva
            // la misma lógica de "más reciente primero".
            return matches.sort((a, b) =>
                (b.seasonTimestamp - a.seasonTimestamp) ||
                (b.dateOrder - a.dateOrder) ||
                String(b.matchId).localeCompare(String(a.matchId))
            );
        }


        window.renderFace2Face = function() {
            const container = document.getElementById('face2face-content');
            const select1 = document.getElementById('face2face-team1');
            const select2 = document.getElementById('face2face-team2');
            const phaseSelect = document.getElementById('face2face-phase-select');
            const seasonSelect = document.getElementById('face2face-season-select');
            if (!container || !select1 || !select2 || !phaseSelect || !seasonSelect) return;

            const clubKey1 = select1.value;
            const clubKey2 = select2.value;
            if (!clubKey1 || !clubKey2 || clubKey1 === clubKey2) {
                container.innerHTML = `<div class="p-8 text-center text-slate-500 bg-slate-50 rounded-xl border border-slate-200"><i class="fa-solid fa-shield-halved text-3xl mb-2"></i><p>Selecciona dos equipos diferentes para ver su historial.</p></div>`;
                return;
            }

            const seasonId = seasonSelect.value || appState.id;
            const t1 = getFace2FaceDisplayTeam(clubKey1, seasonId);
            const t2 = getFace2FaceDisplayTeam(clubKey2, seasonId);
            if (!t1 || !t2) {
                container.innerHTML = `<div class="p-8 text-center text-slate-500 bg-slate-50 rounded-xl border border-slate-200"><i class="fa-solid fa-shield-halved text-3xl mb-2"></i><p>No se pudieron resolver ambos equipos para este filtro.</p></div>`;
                return;
            }

            const matches = getFace2FaceTeamMatches(clubKey1, clubKey2, phaseSelect.value, seasonId);
            let t1Wins = 0, t2Wins = 0, draws = 0, t1Goals = 0, t2Goals = 0;

            matches.forEach(m => {
                const t1GoalsMatch = m.team1Home ? m.homeGoals : m.awayGoals;
                const t2GoalsMatch = m.team1Home ? m.awayGoals : m.homeGoals;
                t1Goals += t1GoalsMatch;
                t2Goals += t2GoalsMatch;
                if (t1GoalsMatch > t2GoalsMatch) t1Wins++;
                else if (t2GoalsMatch > t1GoalsMatch) t2Wins++;
                else draws++;
            });

            const resultText = matches.length === 0 ? 'Sin enfrentamientos registrados' :
                t1Wins > t2Wins ? `${t1.name} tiene más victorias` :
                t2Wins > t1Wins ? `${t2.name} tiene más victorias` : 'Están empatados en victorias';

            const teamCard = (team, wins, goals, side) => `
                <div class="f2f-team-card rounded-xl p-4 flex items-center gap-4 shadow-sm ${side === 1 ? 'md:text-right md:flex-row-reverse' : ''}">
                    <img src="${team.logo}" class="w-16 h-16 rounded-full object-contain border-2 border-emerald-100 bg-white" onerror="this.src='https://placehold.co/64x64/ccc/fff?text=?'">
                    <div class="min-w-0 flex-1">
                        <div class="f2f-team-name font-bold text-lg truncate">${team.name}</div>
                        <div class="mt-2 text-2xl font-black text-emerald-600">${wins}</div>
                        <div class="f2f-muted text-xs">victorias · ${goals} goles</div>
                    </div>
                </div>`;

            const historyHtml = matches.length ? matches.map(m => {
                const t1G = m.team1Home ? m.homeGoals : m.awayGoals;
                const t2G = m.team1Home ? m.awayGoals : m.homeGoals;
                const t1Won = t1G > t2G, t2Won = t2G > t1G;
                return `<div class="f2f-history-row last:border-0 py-3 grid grid-cols-[150px_1fr_auto_1fr] items-center gap-2">
                    <div class="min-w-0">
                        <div class="text-[10px] uppercase tracking-wider font-black text-emerald-600 truncate">${escapeTransferText(m.seasonName || '')}</div>
                        <div class="f2f-muted text-xs truncate">${m.phase === 'liga' ? escapeTransferText(m.label) : '🏆 ' + escapeTransferText(m.label)}</div>
                    </div>
                    <div class="text-right ${t1Won ? 'text-emerald-600 font-black' : 'f2f-history-team'}">${escapeTransferText(m.homeTeam.name)} <span class="mx-1">${m.homeGoals}</span></div>
                    <div class="f2f-separator font-bold">-</div>
                    <div class="${t2Won ? 'text-emerald-600 font-black' : 'f2f-history-team'}"><span class="mr-1">${m.awayGoals}</span> ${escapeTransferText(m.awayTeam.name)}</div>
                </div>`;
            }).join('') : `<div class="py-10 text-center text-slate-500"><i class="fa-solid fa-clock-rotate-left text-3xl mb-2"></i><p>No hay partidos registrados entre estos equipos.</p></div>`;

            container.innerHTML = `
                <div class="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6 items-stretch">
                    ${teamCard(t1, t1Wins, t1Goals, 0)}
                    <div class="f2f-center-card flex flex-col items-center justify-center rounded-xl p-4">
                        <div class="f2f-muted text-xs uppercase tracking-wider font-bold">${seasonId === 'all' ? 'Historial completo' : escapeTransferText(getFace2FaceLeagues(seasonId)[0]?.name || 'Historial')}</div>
                        <div class="f2f-main-text text-4xl font-black mt-1">${matches.length}</div>
                        <div class="f2f-muted text-sm">partidos</div>
                        <div class="mt-3 text-sm font-bold text-emerald-600 text-center">${resultText}</div>
                    </div>
                    ${teamCard(t2, t2Wins, t2Goals, 1)}
                </div>
                <div class="grid grid-cols-3 gap-3 mb-6">
                    <div class="f2f-stat-card f2f-stat-green rounded-lg p-3 text-center"><div class="text-2xl font-black text-emerald-600">${t1Wins}</div><div class="f2f-stat-label text-xs">Victorias ${t1.name}</div></div>
                    <div class="f2f-stat-card f2f-stat-neutral rounded-lg p-3 text-center"><div class="f2f-main-text text-2xl font-black">${draws}</div><div class="f2f-stat-label text-xs">Empates</div></div>
                    <div class="f2f-stat-card f2f-stat-blue rounded-lg p-3 text-center"><div class="text-2xl font-black text-blue-600">${t2Wins}</div><div class="f2f-stat-label text-xs">Victorias ${t2.name}</div></div>
                </div>
                <div class="f2f-history-card rounded-xl overflow-hidden shadow-sm">
                    <div class="f2f-history-header p-3 font-bold flex items-center gap-2"><i class="fa-solid fa-clock-rotate-left"></i> Historial de enfrentamientos</div>
                    <div class="px-4">${historyHtml}</div>
                </div>`;
        };

        function showToast(message) {
            const container = document.getElementById('toast-container');
            const toast = document.createElement('div'); toast.className = 'toast'; toast.innerHTML = `<i class="fa-solid fa-check-circle mr-2"></i> ${message}`;
            container.appendChild(toast); setTimeout(() => { toast.classList.add('hiding'); setTimeout(() => toast.remove(), 300); }, 3000);
        }

        window.saveResults = async function() {
            if (isApplyingRemoteState) return;
            clearTimeout(autoSaveResultsTimer);
            autoSaveResultsTimer = null;

            const competition = getActiveResultsCompetition();
            if (!competition) return;

            const inputs = document.querySelectorAll('.score-input');
            const roundMatchesUpdates = {};

            inputs.forEach(input => {
                const matchId = input.dataset.matchId;
                const type = input.dataset.type;
                const val = input.value === "" ? null : parseInt(input.value, 10);

                if (!roundMatchesUpdates[matchId]) roundMatchesUpdates[matchId] = {};
                if (type === 'home') roundMatchesUpdates[matchId].homeGoals = val;
                if (type === 'away') roundMatchesUpdates[matchId].awayGoals = val;
            });

            competition.matches = (competition.matches || []).map(match =>
                roundMatchesUpdates[match.id]
                    ? { ...match, ...roundMatchesUpdates[match.id] }
                    : match
            );

            bindDomesticCompetition(appState, competition.id);

            const saved = await saveToSupabase();
            if (!saved) {
                showToast(`No se pudieron guardar los resultados de ${competition.name}. Revisa la conexión e inténtalo de nuevo.`);
                return;
            }
            showToast(`Cambios guardados en ${competition.name}`);
            renderStandings();
            renderCurrentMatchday();
        };

        window.saveFixture = async function() {
            const selects = document.querySelectorAll('select[data-fixture-match]');
            const matchUpdates = {}; const selectedTeams = new Set(); let hasDuplicates = false;
            selects.forEach(sel => {
                const teamId = sel.value; if (selectedTeams.has(teamId)) { hasDuplicates = true; } selectedTeams.add(teamId);
                const matchId = sel.dataset.fixtureMatch; const side = sel.dataset.side;
                if (!matchUpdates[matchId]) matchUpdates[matchId] = {};
                if (side === 'home') matchUpdates[matchId].homeId = teamId; if (side === 'away') matchUpdates[matchId].awayId = teamId;
            });
            if (hasDuplicates) { showToast("⚠️ Hay equipos repetidos. Revisa los cruces."); return; }

            const competition = getActiveResultsCompetition();
            if (!competition) return;

            competition.matches = (competition.matches || []).map(m => {
                if (matchUpdates[m.id]) {
                    const updatedMatch = {
                        ...m,
                        homeId: matchUpdates[m.id].homeId,
                        awayId: matchUpdates[m.id].awayId
                    };
                    if (m.homeId !== updatedMatch.homeId || m.awayId !== updatedMatch.awayId) {
                        updatedMatch.homeGoals = null;
                        updatedMatch.awayGoals = null;
                    }
                    return updatedMatch;
                }
                return m;
            });

            bindDomesticCompetition(appState, competition.id);

            await saveToSupabase(); showToast(`Cruces de la Fecha ${currentMatchday} actualizados`);
            isEditingFixture = false; resetEditButton(); renderAll(); 
        };

        window.addTeam = async function() {
            // Conserva cualquier edición pendiente antes de volver a dibujar la sección.
            appState.teams = appState.teams.map(team => {
                const nameInput = document.getElementById(`name-${team.id}`);
                const logoInput = document.getElementById(`logo-${team.id}`);
                if (!nameInput || !logoInput) return team;
                return {
                    ...team,
                    name: nameInput.value.trim() || team.name,
                    logo: logoInput.value.trim() || team.logo
                };
            });

            const usedIds = new Set(appState.teams.map(team => team.id));
            let nextNumber = appState.teams.reduce((max, team) => {
                const match = /^t(\d+)$/.exec(team.id);
                return match ? Math.max(max, parseInt(match[1], 10)) : max;
            }, 0) + 1;

            while (usedIds.has(`t${nextNumber}`)) nextNumber++;

            const newTeam = {
                id: `t${nextNumber}`,
                clubKey: makeId('club'),
                name: `Equipo ${nextNumber}`,
                logo: `https://placehold.co/100x100/4f46e5/ffffff?text=E${nextNumber}&font=Montserrat`,
                players: []
            };

            appState.teams.push(newTeam);
            // Un equipo nuevo queda sin división para no alterar calendarios existentes.
            // El administrador puede asignarlo desde "Configurar Liga 1 / Liga 2".
            await saveToSupabase();

            // Actualiza Equipos, Posiciones, estadísticas y selectores que dependan de los equipos.
            renderAll();
            showToast(`${newTeam.name} agregado. Asígnalo a Liga 1 o Liga 2 desde el configurador.`);

            // Facilita renombrarlo inmediatamente.
            requestAnimationFrame(() => {
                const input = document.getElementById(`name-${newTeam.id}`);
                if (input) { input.focus(); input.select(); }
            });
        };

        window.deleteTeam = async function(teamId) {
            const team = appState.teams.find(t => t.id === teamId);
            if (!team) return;

            // Conserva cualquier edición pendiente en los demás equipos antes de eliminar.
            appState.teams = appState.teams.map(currentTeam => {
                const nameInput = document.getElementById(`name-${currentTeam.id}`);
                const logoInput = document.getElementById(`logo-${currentTeam.id}`);
                if (!nameInput || !logoInput) return currentTeam;
                return {
                    ...currentTeam,
                    name: nameInput.value.trim() || currentTeam.name,
                    logo: logoInput.value.trim() || currentTeam.logo
                };
            });

            const currentTeam = appState.teams.find(t => t.id === teamId) || team;
            const affectedMatches = appState.matches.filter(m => m.homeId === teamId || m.awayId === teamId).length;
            const hasPlayedMatches = appState.matches.some(m => m.homeGoals !== null || m.awayGoals !== null);
            const warning = affectedMatches > 0
                ? (hasPlayedMatches
                    ? `\n\nTambién se eliminarán ${affectedMatches} partido(s) de liga en los que participa este equipo para evitar referencias rotas.`
                    : `\n\nComo la temporada aún no empezó, el calendario completo se regenerará automáticamente.`)
                : '';

            if (!confirm(`¿Seguro que quieres eliminar a "${currentTeam.name}"? Esta acción no se puede deshacer.${warning}`)) return;

            const removedPlayerIds = new Set((currentTeam.players || []).map(p => p.id));

            // Elimina el equipo. Si no hubo resultados, recalcula todo el calendario; si ya empezó, conserva el resto.
            appState.teams = appState.teams.filter(t => t.id !== teamId);
            if (!hasPlayedMatches) {
                appState.matches = generateRoundRobinMatches(appState.teams);
                appState.matchdayMvps = {};
                currentMatchday = 1;
            } else {
                appState.matches = appState.matches.filter(m => m.homeId !== teamId && m.awayId !== teamId);
            }

            // Limpia el equipo de Liga 1 y Liga 2, no solo de la división que esté abierta.
            if (Array.isArray(appState.domesticLeagues)) {
                appState.domesticLeagues.forEach(competition => {
                    const hadTeam = (competition.teamIds || []).includes(teamId);
                    if (!hadTeam) return;

                    const competitionHadPlayed = (competition.matches || []).some(match =>
                        match.homeGoals !== null || match.awayGoals !== null ||
                        !!match.mvp ||
                        (Array.isArray(match.lineupHome) && match.lineupHome.length) ||
                        (Array.isArray(match.lineupAway) && match.lineupAway.length)
                    );

                    competition.teamIds = (competition.teamIds || []).filter(id => id !== teamId);
                    competition.participantCount = competition.teamIds.length;

                    if (competitionHadPlayed) {
                        competition.matches = (competition.matches || []).filter(match => match.homeId !== teamId && match.awayId !== teamId);
                    } else {
                        const remainingTeams = appState.teams.filter(team => competition.teamIds.includes(team.id));
                        competition.matches = generateRoundRobinMatches(remainingTeams);
                        competition.matchdayMvps = {};
                    }

                    Object.keys(competition.matchdayMvps || {}).forEach(round => {
                        if (removedPlayerIds.has(competition.matchdayMvps[round])) {
                            competition.matchdayMvps[round] = null;
                        }
                    });
                });
                bindDomesticCompetition(appState, appState.activeDomesticLeagueId || 'liga1');
            }

            // Limpia MVP de fecha pertenecientes a jugadores del equipo eliminado.
            if (appState.matchdayMvps) {
                Object.keys(appState.matchdayMvps).forEach(round => {
                    if (removedPlayerIds.has(appState.matchdayMvps[round])) {
                        appState.matchdayMvps[round] = null;
                    }
                });
            }

            // Limpia referencias del equipo/jugadores en TODAS las eliminatorias de esta temporada.
            syncActiveBracketEdition();
            (appState.bracketEditions || []).forEach(edition => {
                const bracket = edition.data;
                if (!bracket) return;
                getBracketMatchEntries(bracket).forEach(({match}) => {
                    if (!match) return;
                    const removedHome = match.home === teamId;
                    const removedAway = match.away === teamId;
                    const teamWasPresent = removedHome || removedAway;
                    if (removedHome) { match.home = null; match.lineupHome = []; }
                    if (removedAway) { match.away = null; match.lineupAway = []; }
                    if (teamWasPresent) {
                        ['hScoreIda', 'aScoreIda', 'hScoreVuelta', 'aScoreVuelta', 'hScore', 'aScore', 'mvpIda', 'mvpVuelta', 'mvp'].forEach(field => {
                            if (field in match) match[field] = null;
                        });
                    } else {
                        ['mvpIda', 'mvpVuelta', 'mvp'].forEach(field => {
                            if (removedPlayerIds.has(match[field])) match[field] = null;
                        });
                    }
                });
                if (removedPlayerIds.has(bracket.tournamentMvp)) bracket.tournamentMvp = null;
            });
            const activeEdition = appState.bracketEditions.find(e => e.id === appState.activeBracketId);
            if (activeEdition) appState.bracket = activeEdition.data;

            await saveToSupabase();
            renderAll();
            showToast(`${currentTeam.name} eliminado correctamente`);
        };

        window.saveTeams = async function() {
            const updatedTeams = appState.teams.map(team => {
                const nameInput = document.getElementById(`name-${team.id}`).value.trim();
                const logoInput = document.getElementById(`logo-${team.id}`).value.trim();
                return { ...team, name: nameInput || team.name, logo: logoInput || team.logo };
            });
            appState.teams = updatedTeams; await saveToSupabase(); showToast('Equipos actualizados correctamente'); renderAll();
        };

        function getCloudStateSignature(data) {
            try {
                return JSON.stringify(data);
            } catch (error) {
                console.warn('No se pudo crear la firma del estado:', error);
                return '';
            }
        }

        function rememberLocalWriteSignature(signature) {
            if (!signature) return;
            const now = Date.now();
            recentLocalWriteSignatures.set(signature, now);

            if (recentLocalWriteSignatures.size > 12) {
                for (const [key, timestamp] of recentLocalWriteSignatures) {
                    if (now - timestamp > 15000 || recentLocalWriteSignatures.size > 8) {
                        recentLocalWriteSignatures.delete(key);
                    }
                }
            }
        }

        function isRecentLocalWriteSignature(signature) {
            if (!signature) return false;
            const timestamp = recentLocalWriteSignatures.get(signature);
            if (!timestamp) return false;
            if (Date.now() - timestamp > 15000) {
                recentLocalWriteSignatures.delete(signature);
                return false;
            }
            return true;
        }

        async function saveToSupabase() {
            if (isApplyingRemoteState) return true;
            if (!isAdmin || !isAuthenticatedUser(currentUser?.id)) {
                showToast("Modo espectador: solo el administrador puede guardar cambios.");
                return false;
            }
            if (!lastCloudMergeBaseline) {
                showToast('Aún no hay una copia válida de Supabase para fusionar. Espera la sincronización o pulsa "Restaurar liga".');
                return false;
            }

            // Mantener sincronizados los trofeos de equipo con el palmarés
            // individual de los jugadores vinculados.
            syncAllTeamTrophiesToPlayers();

            // Antes de guardar, conciliamos premios de competiciones de la temporada activa.
            // Es idempotente: no duplica pagos y corrige importe/campeón si cambian los resultados.
            syncAutomaticCompetitionPrizes(appState);

            // Mantener el roster de Agentes Libres consistente con los últimos
            // movimientos ya registrados.
            migrateLeagueFreeAgentRoster(appState);
            backfillTransferPlayerImages(appState);
            backfillLeagueRosterPlayerImages(appState);

            const dataToSave = getPersistableState();
            if (!dataToSave || !supabase) return false;

            const signature = getCloudStateSignature(dataToSave);

            // No enviar dos veces exactamente el mismo estado.
            if (signature && signature === lastCloudSnapshotSignature) {
                return true;
            }

            // Si ya hay una escritura idéntica en cola, reutilizarla.
            if (signature && queuedCloudWritePromises.has(signature)) {
                return queuedCloudWritePromises.get(signature);
            }

            // Copia inmutable: preserva el orden correcto aunque el usuario siga editando.
            const frozenState = dataToSave;
            rememberLocalWriteSignature(signature);

            const writeOperation = async () => {
                if (signature && signature === lastCloudSnapshotSignature) {
                    return true;
                }

                try {
                    const mergedState = await saveLeagueData(supabase, frozenState, lastCloudMergeBaseline);
                    const mergedSignature = getCloudStateSignature(mergedState);
                    if (mergedSignature !== signature && rootState) {
                        const reconciledState = mergeLeagueDataStates(frozenState, rootState, mergedState);
                        applyRemoteState(() => {
                            const previousLeagueId = appState?.id;
                            rootState = normalizeRootState(reconciledState);
                            activateLeague(rootState.activeLeagueId, previousLeagueId !== rootState.activeLeagueId);
                            renderAll();
                            applyAdminUiRestrictions();
                        });
                    }
                    lastCloudSnapshot = deepClone(mergedState);
                    lastCloudSnapshotSignature = mergedSignature;
                    lastCloudMergeBaseline = deepClone(mergedState);
                    cloudDataNeedsRestore = false;
                    rememberLocalWriteSignature(mergedSignature);
                    safeSetLocalStorage(CLOUD_CACHE_KEY, mergedSignature || JSON.stringify(mergedState));
                    return true;
                } catch (error) {
                    recentLocalWriteSignatures.delete(signature);
                    console.error("Error saving data:", error);
                    showToast("Error al guardar en la nube. Revisa Supabase o tu conexión.");
                    return false;
                }
            };

            const queuedPromise = supabaseWriteQueue.then(writeOperation, writeOperation);
            supabaseWriteQueue = queuedPromise.then(() => undefined, () => undefined);

            if (signature) {
                queuedCloudWritePromises.set(signature, queuedPromise);
                queuedPromise.finally(() => {
                    if (queuedCloudWritePromises.get(signature) === queuedPromise) {
                        queuedCloudWritePromises.delete(signature);
                    }
                });
            }

            return queuedPromise;
        }

        // --- SISTEMA DE ESTADÍSTICAS ---
        let statsDomesticLeagueId = null;

        function getStatsDomesticLeagueId() {
            const preferred = statsDomesticLeagueId || appState?.activeDomesticLeagueId || 'liga1';
            const exists = (appState?.domesticLeagues || []).some(comp => comp.id === preferred);

            if (exists) {
                statsDomesticLeagueId = preferred;
                return preferred;
            }

            statsDomesticLeagueId = (appState?.domesticLeagues || [])[0]?.id || 'liga1';
            return statsDomesticLeagueId;
        }

        function getStatsDomesticCompetition() {
            return getDomesticCompetition(appState, getStatsDomesticLeagueId());
        }

        function getStatsDomesticTeams() {
            return getDomesticTeams(appState, getStatsDomesticLeagueId());
        }

        window.switchStatsDomesticLeague = function(competitionId) {
            if (!['liga1', 'liga2'].includes(competitionId)) return;
            if (!(appState?.domesticLeagues || []).some(comp => comp.id === competitionId)) return;

            statsDomesticLeagueId = competitionId;
            renderStats();
        };

        function renderStatsDomesticLeagueToggle(phase) {
            const toggle = document.getElementById('stats-domestic-league-toggle');
            const liga1Btn = document.getElementById('stats-liga1-btn');
            const liga2Btn = document.getElementById('stats-liga2-btn');
            if (!toggle || !liga1Btn || !liga2Btn) return;

            const show = phase === 'liga';
            toggle.classList.toggle('hidden', !show);
            toggle.classList.toggle('flex', show);
            if (!show) return;

            const activeId = getStatsDomesticLeagueId();
            const setState = (button, active) => {
                button.className = active
                    ? 'px-3 py-1.5 rounded-md text-xs font-black transition-colors bg-emerald-600 text-white shadow-sm'
                    : 'px-3 py-1.5 rounded-md text-xs font-black transition-colors text-slate-600 hover:bg-white';
            };

            setState(liga1Btn, activeId === 'liga1');
            setState(liga2Btn, activeId === 'liga2');

            liga1Btn.textContent = getDomesticCompetition(appState, 'liga1')?.name || 'Liga 1';
            liga2Btn.textContent = getDomesticCompetition(appState, 'liga2')?.name || 'Liga 2';
        }

        function getStatsPhaseBracketEdition(phase) {
            if (!phase || phase === 'liga') return null;

            if (phase.startsWith('elim:')) {
                const editionId = phase.slice(5);
                return (appState.bracketEditions || []).find(edition => edition.id === editionId) || null;
            }

            if (phase === 'eliminatoria') {
                return (appState.bracketEditions || []).find(edition => edition.id === appState.activeBracketId)
                    || (appState.bracketEditions || [])[0]
                    || null;
            }

            return null;
        }

        function renderStatsPhaseOptions() {
            const select = document.getElementById('stats-phase-select');
            if (!select || !appState) return 'liga';

            const previousValue = select.value || 'liga';
            const editions = [...(appState.bracketEditions || [])]
                .sort((a, b) => new Date(a.createdAt || 0) - new Date(b.createdAt || 0));

            const signature = JSON.stringify(editions.map(edition => [edition.id, edition.name]));

            if (select.dataset.eliminationsSignature !== signature) {
                select.innerHTML = `
                    <option value="liga">Fase Regular (Liga)</option>
                    ${editions.map(edition =>
                        `<option value="elim:${edition.id}">${escapeTransferText(edition.name || 'Eliminatoria')} (Eliminatorias)</option>`
                    ).join('')}
                `;
                select.dataset.eliminationsSignature = signature;
            }

            const validValues = new Set([...select.options].map(option => option.value));

            if (validValues.has(previousValue)) {
                select.value = previousValue;
            } else if (
                previousValue === 'eliminatoria' &&
                appState.activeBracketId &&
                validValues.has(`elim:${appState.activeBracketId}`)
            ) {
                select.value = `elim:${appState.activeBracketId}`;
            } else {
                select.value = 'liga';
            }

            return select.value;
        }

        function calculatePlayerStats(phase) {
            const stats = {};
            const statsCompetition = phase === 'liga'
                ? getStatsDomesticCompetition()
                : getStatsPhaseBracketEdition(phase);
            const statCompetitionId = statsCompetition?.id;
            const normalizeCompetitionName = value => String(value || '').trim().toLocaleLowerCase();
            const disciplineCompetitions = getDisciplineCompetitions();
            const disciplineCards = (appState.disciplinaryCards || []).filter(card => {
                const cardCompetition = disciplineCompetitions.find(item => item.id === card.competitionId)
                    || disciplineCompetitions.find(item =>
                        normalizeCompetitionName(item.name) === normalizeCompetitionName(card.competitionName)
                    );
                return cardCompetition?.id === statCompetitionId;
            });
            
            appState.teams.forEach(team => {
                if(team.players) {
                    team.players.forEach(p => {
                        stats[p.id] = { 
                            id: p.id, name: p.name, num: p.num, img: p.img, 
                            teamId: team.id, teamName: team.name, teamLogo: team.logo, 
                            goals: 0, assists: 0, yellows: 0, reds: 0, 
                            ratingSum: 0, ratingCount: 0, mvpMatch: 0, mvpMatchday: 0
                        };
                    });
                }
            });

            const processLineup = (lineup) => {
                if(!lineup) return;
                lineup.forEach(entry => {
                    if(entry.id && stats[entry.id]) {
                        if(entry.goals) stats[entry.id].goals += parseInt(entry.goals);
                        if(entry.assists) stats[entry.id].assists += parseInt(entry.assists);
                        if(entry.yellows) stats[entry.id].yellows += parseInt(entry.yellows);
                        if(entry.reds) stats[entry.id].reds += parseInt(entry.reds);
                        if(entry.rating && parseFloat(entry.rating) > 0) {
                            stats[entry.id].ratingSum += parseFloat(entry.rating);
                            stats[entry.id].ratingCount += 1;
                        }
                    }
                });
            };

            if (phase === 'liga') {
                const statsCompetition = getStatsDomesticCompetition();
                const statsMatches = Array.isArray(statsCompetition?.matches) ? statsCompetition.matches : [];
                const statsMatchdayMvps = statsCompetition?.matchdayMvps && typeof statsCompetition.matchdayMvps === 'object'
                    ? statsCompetition.matchdayMvps
                    : {};

                statsMatches.forEach(m => {
                    processLineup(m.lineupHome);
                    processLineup(m.lineupAway);
                    if (m.mvp && stats[m.mvp]) stats[m.mvp].mvpMatch += 1;
                });

                Object.values(statsMatchdayMvps).forEach(mvpId => {
                    if (mvpId && stats[mvpId]) stats[mvpId].mvpMatchday += 1;
                });
            } else {
                const edition = getStatsPhaseBracketEdition(phase);
                const selectedBracket = edition?.data || null;

                if (selectedBracket) {
                    Object.values(selectedBracket).forEach(m => {
                        if (m && typeof m === 'object' && m.id) {
                            processLineup(m.lineupHome);
                            processLineup(m.lineupAway);

                            if (m.mvpIda && stats[m.mvpIda]) stats[m.mvpIda].mvpMatch += 1;
                            if (m.mvpVuelta && stats[m.mvpVuelta]) stats[m.mvpVuelta].mvpMatch += 1;
                            if (m.mvp && stats[m.mvp]) stats[m.mvp].mvpMatch += 1;
                        }
                    });

                    if (selectedBracket.tournamentMvp && stats[selectedBracket.tournamentMvp]) {
                        stats[selectedBracket.tournamentMvp].mvpMatchday += 1;
                    }
                }
            }

            const disciplineCounts = new Map();
            disciplineCards.forEach(card => {
                let player = card.playerId ? stats[card.playerId] : null;
                if (player && (
                    (card.teamId && player.teamId !== card.teamId) ||
                    (card.playerName && normalizeCompetitionName(player.name) !== normalizeCompetitionName(card.playerName))
                )) player = null;
                if (!player) {
                    player = Object.values(stats).find(item =>
                        (!card.teamId || item.teamId === card.teamId) &&
                        normalizeCompetitionName(item.name) === normalizeCompetitionName(card.playerName)
                    );
                }
                if (!player) {
                    const playerKey = card.playerId || `${card.teamId}:${String(card.playerName || '').toLocaleLowerCase()}`;
                    const team = appState.teams.find(item => item.id === card.teamId);
                    player = stats[playerKey] = {
                        id: card.playerId || playerKey,
                        name: card.playerName || 'Jugador',
                        img: team?.logo || '',
                        teamId: card.teamId || '',
                        teamName: card.teamName || team?.name || '',
                        teamLogo: team?.logo || '',
                        goals: 0,
                        assists: 0,
                        yellows: 0,
                        reds: 0,
                        ratingSum: 0,
                        ratingCount: 0,
                        mvpMatch: 0,
                        mvpMatchday: 0
                    };
                }
                const counts = disciplineCounts.get(player) || { yellow: 0, red: 0 };
                counts[card.type === 'red' ? 'red' : 'yellow'] += 1;
                disciplineCounts.set(player, counts);
            });

            disciplineCounts.forEach((counts, player) => {
                // Event totals may already include manual records; use the larger
                // source count per player/type so the same card is not counted twice.
                player.yellows = Math.max(player.yellows, counts.yellow);
                player.reds = Math.max(player.reds, counts.red);
            });

            const playersArr = Object.values(stats);
            
            playersArr.forEach(p => {
                p.avgRating = p.ratingCount > 0 ? (p.ratingSum / p.ratingCount) : 0;
            });

            const topScorers = [...playersArr].filter(p => p.goals > 0).sort((a, b) => b.goals - a.goals);
            const topAssists = [...playersArr].filter(p => p.assists > 0).sort((a, b) => b.assists - a.assists);
            const topYellows = [...playersArr].filter(p => p.yellows > 0).sort((a, b) => b.yellows - a.yellows);
            const topReds = [...playersArr].filter(p => p.reds > 0).sort((a, b) => b.reds - a.reds);
            const topRated = [...playersArr].filter(p => p.ratingCount > 0).sort((a, b) => b.avgRating - a.avgRating);
            const topMvpMatch = [...playersArr].filter(p => p.mvpMatch > 0).sort((a, b) => b.mvpMatch - a.mvpMatch);
            const topMvpMatchday = [...playersArr].filter(p => p.mvpMatchday > 0).sort((a, b) => b.mvpMatchday - a.mvpMatchday);

            return { topScorers, topAssists, topYellows, topReds, topRated, topMvpMatch, topMvpMatchday };
        }

        window.renderStats = function() {
            const phase = renderStatsPhaseOptions();
            renderStatsDomesticLeagueToggle(phase);

            const competitionLabel = document.getElementById('stats-competition-label');
            if (competitionLabel) {
                if (phase === 'liga') {
                    const statsCompetition = getStatsDomesticCompetition();
                    competitionLabel.textContent = `${statsCompetition?.name || 'Liga'} · Fase Regular`;
                } else {
                    const edition = getStatsPhaseBracketEdition(phase);
                    competitionLabel.textContent = edition
                        ? `${edition.name} · estadísticas independientes`
                        : 'Eliminatoria';
                }
            }

            // Mostrar u Ocultar el contenedor del gráfico de evolución dependiendo de la fase
            const chartContainer = document.getElementById('evolution-chart-container');
            if (chartContainer) {
                chartContainer.style.display = phase === 'liga' ? 'block' : 'none';
            }
            
            // Cambiar dinámicamente el título del contenedor de MVP (Fecha vs Torneo)
            const mvpMatchdayTitle = document.getElementById('mvp-matchday-title');
            if (mvpMatchdayTitle) {
                if (phase !== 'liga') {
                    const edition = getStatsPhaseBracketEdition(phase);
                    mvpMatchdayTitle.innerHTML = `<i class="fa-solid fa-trophy"></i> MVP del Torneo${edition?.name ? ` · ${escapeTransferText(edition.name)}` : ''}`;
                } else {
                    mvpMatchdayTitle.innerHTML = '<i class="fa-solid fa-trophy"></i> MVP de la Fecha';
                }
            }
            
            const { topScorers, topAssists, topYellows, topReds, topRated, topMvpMatch, topMvpMatchday } = calculatePlayerStats(phase);
            
            const renderList = (containerId, list, type) => {
                const container = document.getElementById(containerId);
                if(!container) return;
                
                if(list.length === 0) {
                    container.innerHTML = '<li class="p-6 text-center text-slate-500 text-sm col-span-full">No hay registros en esta fase aún.</li>';
                    return;
                }
                container.innerHTML = list.map((p, i) => {
                    let valDisplay = ''; let colorClass = ''; let extraInfo = '';
                    
                    if(type === 'goals') { valDisplay = p.goals; colorClass = 'text-emerald-600'; }
                    else if(type === 'assists') { valDisplay = p.assists; colorClass = 'text-blue-600'; }
                    else if(type === 'yellows') { valDisplay = p.yellows; colorClass = 'text-yellow-500'; }
                    else if(type === 'reds') { valDisplay = p.reds; colorClass = 'text-red-600'; }
                    else if(type === 'rating') { 
                        valDisplay = p.avgRating.toFixed(2); colorClass = 'text-indigo-600'; 
                        extraInfo = `<div class="text-[10px] text-slate-400 font-normal leading-none mt-1">${p.ratingCount} PJ</div>`;
                    }
                    else if(type === 'mvpMatch') { valDisplay = p.mvpMatch; colorClass = 'text-amber-500'; }
                    else if(type === 'mvpMatchday') { valDisplay = p.mvpMatchday; colorClass = 'text-amber-600'; }

                    return `
                    <li class="p-3 flex items-center gap-3 hover:bg-slate-50 transition-colors border-b border-slate-100 last:border-0" style="border-color: inherit;">
                        <div class="font-bold text-slate-400 w-5 text-center">${i+1}</div>
                        <img src="${p.img || 'https://placehold.co/40x40/ccc/fff'}" referrerpolicy="no-referrer" decoding="async" class="w-8 h-8 rounded-full border object-cover" onerror="this.onerror=null;this.src='https://placehold.co/40x40/ccc/fff'">
                        <div class="flex-1 min-w-0">
                            <div class="font-semibold text-sm text-slate-800 truncate player-name-stats">${p.name}</div>
                            <div class="text-[10px] text-slate-500 flex items-center gap-1"><img src="${p.teamLogo}" class="w-3 h-3 rounded-full object-contain" onerror="this.src='https://placehold.co/12x12/ccc/fff'"> ${p.teamName}</div>
                        </div>
                        <div class="flex flex-col items-center justify-center w-12">
                            <div class="font-bold text-lg ${colorClass} text-center">${valDisplay}</div>
                            ${extraInfo}
                        </div>
                    </li>
                `}).join('');
            };

            renderList('top-scorers-list', topScorers, 'goals');
            renderList('top-assists-list', topAssists, 'assists');
            renderList('top-yellows-list', topYellows, 'yellows');
            renderList('top-reds-list', topReds, 'reds');
            renderList('top-rated-list', topRated, 'rating');
            renderList('top-mvp-match-list', topMvpMatch, 'mvpMatch');
            renderList('top-mvp-matchday-list', topMvpMatchday, 'mvpMatchday');
            renderDisciplineManager();

            // Agrupar llamadas rápidas: solo se dibuja el último frame solicitado.
            if (phase === 'liga') {
                scheduleEvolutionChartRender();
            } else if (evolutionChartRenderFrame !== null) {
                cancelAnimationFrame(evolutionChartRenderFrame);
                evolutionChartRenderFrame = null;
            }
        };

        let editingDisciplineCardId = null;

        function getDisciplineCompetitions() {
            return [
                ...(appState?.domesticLeagues || []).map(competition => ({
                    id: competition.id,
                    name: competition.name
                })),
                ...(appState?.bracketEditions || []).map(edition => ({
                    id: edition.id,
                    name: edition.name
                }))
            ];
        }

        function renderDisciplineManager() {
            if (!appState) return;

            const competitionSelect = document.getElementById('discipline-competition');
            const teamSelect = document.getElementById('discipline-team');
            const teamFilter = document.getElementById('discipline-filter-team');
            const competitions = getDisciplineCompetitions();
            const teams = appState.teams || [];

            if (competitionSelect) {
                const selected = competitionSelect.value || appState.activeDomesticLeagueId || 'liga1';
                const signature = JSON.stringify(competitions.map(item => [item.id, item.name]));
                if (competitionSelect.dataset.optionsSignature !== signature) {
                    competitionSelect.innerHTML = competitions.map(item =>
                        `<option value="${escapeTransferText(item.id)}">${escapeTransferText(item.name)}</option>`
                    ).join('');
                    competitionSelect.dataset.optionsSignature = signature;
                }
                competitionSelect.value = competitions.some(item => item.id === selected)
                    ? selected
                    : competitions[0]?.id || '';
            }

            if (teamSelect) {
                const selected = teamSelect.value;
                const signature = JSON.stringify(teams.map(team => [team.id, team.name]));
                if (teamSelect.dataset.optionsSignature !== signature) {
                    teamSelect.innerHTML = teams.map(team =>
                        `<option value="${escapeTransferText(team.id)}">${escapeTransferText(team.name)}</option>`
                    ).join('');
                    teamSelect.dataset.optionsSignature = signature;
                }
                if (teams.some(team => team.id === selected)) teamSelect.value = selected;
                else teamSelect.value = teams[0]?.id || '';
                updateDisciplinePlayerOptions();
            }

            if (teamFilter) {
                const selected = teamFilter.value;
                const signature = JSON.stringify(teams.map(team => [team.id, team.name]));
                if (teamFilter.dataset.optionsSignature !== signature) {
                    teamFilter.innerHTML = '<option value="">Todos los equipos</option>' + teams.map(team =>
                        `<option value="${escapeTransferText(team.id)}">${escapeTransferText(team.name)}</option>`
                    ).join('');
                    teamFilter.dataset.optionsSignature = signature;
                }
                if (teams.some(team => team.id === selected)) teamFilter.value = selected;
                else teamFilter.value = '';
            }

            window.renderDisciplineCards();
        }

        window.updateDisciplinePlayerOptions = function() {
            const teamId = document.getElementById('discipline-team')?.value;
            const team = appState?.teams?.find(item => item.id === teamId);
            const datalist = document.getElementById('discipline-player-options');
            if (!datalist) return;
            datalist.innerHTML = (team?.players || []).map(player =>
                `<option value="${escapeTransferText(player.name || '')}"></option>`
            ).join('');
        };

        window.renderDisciplineCards = function() {
            const body = document.getElementById('discipline-cards-body');
            const summary = document.getElementById('discipline-summary');
            if (!body || !appState) return;

            const teamId = document.getElementById('discipline-filter-team')?.value || '';
            const query = (document.getElementById('discipline-filter-player')?.value || '').trim().toLocaleLowerCase();
            const cards = Array.isArray(appState.disciplinaryCards) ? appState.disciplinaryCards : [];
            const totalsByPlayer = new Map();
            cards.forEach(card => {
                const key = card.playerId || `${card.teamId}:${String(card.playerName || '').toLocaleLowerCase()}`;
                const totals = totalsByPlayer.get(key) || { yellow: 0, red: 0 };
                totals[card.type === 'red' ? 'red' : 'yellow'] += 1;
                totalsByPlayer.set(key, totals);
            });

            const visible = cards.filter(card =>
                (!teamId || card.teamId === teamId) &&
                (!query || String(card.playerName || '').toLocaleLowerCase().includes(query))
            ).sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')));

            const yellowCount = visible.filter(card => card.type !== 'red').length;
            const redCount = visible.length - yellowCount;
            if (summary) {
                summary.textContent = `${visible.length} registro${visible.length === 1 ? '' : 's'} · ${yellowCount} amarillas · ${redCount} rojas en ${appState.name || 'esta temporada'}`;
            }

            if (!visible.length) {
                body.innerHTML = '<tr><td colspan="7" class="p-6 text-center text-slate-500">No hay tarjetas registradas para estos filtros.</td></tr>';
                return;
            }

            body.innerHTML = visible.map(card => {
                const totals = totalsByPlayer.get(card.playerId || `${card.teamId}:${String(card.playerName || '').toLocaleLowerCase()}`) || { yellow: 0, red: 0 };
                const typeName = card.type === 'red' ? 'Roja' : 'Amarilla';
                const typeClass = card.type === 'red'
                    ? 'bg-red-100 text-red-700'
                    : 'bg-yellow-100 text-yellow-800';
                return `<tr>
                    <td class="p-3 font-semibold text-slate-800">${escapeTransferText(card.playerName)}</td>
                    <td class="p-3 text-slate-600">${escapeTransferText(card.teamName)}</td>
                    <td class="p-3 text-slate-600">${escapeTransferText(card.competitionName || 'Competición')}</td>
                    <td class="p-3 text-slate-600">${escapeTransferText(card.matchday)}</td>
                    <td class="p-3"><span class="rounded-full px-2.5 py-1 text-xs font-black ${typeClass}">${typeName}</span></td>
                    <td class="p-3 whitespace-nowrap"><span class="font-bold text-yellow-600">${totals.yellow} A</span><span class="mx-1 text-slate-300">·</span><span class="font-bold text-red-600">${totals.red} R</span></td>
                    <td data-admin-only class="p-3 whitespace-nowrap">
                        <button type="button" onclick="editDisciplineCard('${escapeTransferText(card.id)}')" class="text-indigo-600 hover:text-indigo-800 font-bold mr-3" title="Editar"><i class="fa-solid fa-pen"></i></button>
                        <button type="button" onclick="deleteDisciplineCard('${escapeTransferText(card.id)}')" class="text-red-600 hover:text-red-800 font-bold" title="Eliminar"><i class="fa-solid fa-trash"></i></button>
                    </td>
                </tr>`;
            }).join('');
        };

        function resetDisciplineCardForm() {
            editingDisciplineCardId = null;
            const name = document.getElementById('discipline-player-name');
            const matchday = document.getElementById('discipline-matchday');
            const type = document.getElementById('discipline-card-type');
            const title = document.getElementById('discipline-form-title');
            const saveButton = document.getElementById('discipline-save-button');
            const cancelButton = document.getElementById('discipline-cancel-button');
            if (name) name.value = '';
            if (matchday) matchday.value = '';
            if (type) type.value = 'yellow';
            if (title) title.textContent = 'Registrar tarjeta';
            if (saveButton) saveButton.innerHTML = '<i class="fa-solid fa-floppy-disk mr-1"></i>Guardar';
            if (cancelButton) cancelButton.classList.add('hidden');
        }

        window.cancelDisciplineCardEdit = function() {
            resetDisciplineCardForm();
        };

        window.editDisciplineCard = function(cardId) {
            if (!adminActionAllowed()) return;
            const card = (appState?.disciplinaryCards || []).find(item => item.id === cardId);
            if (!card) return;

            editingDisciplineCardId = card.id;
            document.getElementById('discipline-competition').value = card.competitionId;
            document.getElementById('discipline-team').value = card.teamId;
            window.updateDisciplinePlayerOptions();
            document.getElementById('discipline-player-name').value = card.playerName || '';
            document.getElementById('discipline-card-type').value = card.type === 'red' ? 'red' : 'yellow';
            document.getElementById('discipline-matchday').value = card.matchday || '';
            document.getElementById('discipline-form-title').textContent = 'Editar tarjeta';
            document.getElementById('discipline-save-button').innerHTML = '<i class="fa-solid fa-floppy-disk mr-1"></i>Guardar cambios';
            document.getElementById('discipline-cancel-button').classList.remove('hidden');
            document.getElementById('discipline-player-name').focus();
        };

        window.saveDisciplineCard = async function() {
            if (!adminActionAllowed()) return;

            const competitionId = document.getElementById('discipline-competition')?.value || '';
            const teamId = document.getElementById('discipline-team')?.value || '';
            const playerName = document.getElementById('discipline-player-name')?.value.trim() || '';
            const type = document.getElementById('discipline-card-type')?.value === 'red' ? 'red' : 'yellow';
            const matchday = document.getElementById('discipline-matchday')?.value.trim() || '';
            const competition = getDisciplineCompetitions().find(item => item.id === competitionId);
            const team = appState?.teams?.find(item => item.id === teamId);

            if (!competition || !team || !playerName || !matchday) {
                showToast('Completa competición, equipo, jugador y fecha/jornada.');
                return;
            }

            const player = (team.players || []).find(item =>
                String(item.name || '').trim().toLocaleLowerCase() === playerName.toLocaleLowerCase()
            );
            const cards = Array.isArray(appState.disciplinaryCards) ? appState.disciplinaryCards : [];
            appState.disciplinaryCards = cards;
            const editedIndex = cards.findIndex(card => card.id === editingDisciplineCardId);
            const previousCard = editedIndex >= 0 ? deepClone(cards[editedIndex]) : null;
            const card = {
                id: previousCard?.id || makeId('card'),
                competitionId,
                competitionName: competition.name,
                teamId: team.id,
                teamName: team.name,
                playerId: player?.id || (
                    previousCard?.teamId === team.id &&
                    String(previousCard?.playerName || '').toLocaleLowerCase() === playerName.toLocaleLowerCase()
                        ? previousCard.playerId
                        : ''
                ),
                playerName,
                type,
                matchday,
                createdAt: previousCard?.createdAt || new Date().toISOString()
            };

            if (editedIndex >= 0) cards[editedIndex] = card;
            else cards.push(card);
            window.renderDisciplineCards();

            let saved = false;
            try {
                saved = await saveToSupabase();
            } catch (error) {
                console.error('Error al guardar la tarjeta:', error);
            }
            if (!saved) {
                if (editedIndex >= 0) cards[editedIndex] = previousCard;
                else appState.disciplinaryCards = cards.filter(item => item.id !== card.id);
                renderStats();
                showToast(`No se pudo guardar la tarjeta en ${appState.name}. Revisa la conexión e inténtalo de nuevo.`);
                return;
            }

            resetDisciplineCardForm();
            renderStats();
            showToast(`Tarjeta guardada en ${appState.name}.`);
        };

        window.deleteDisciplineCard = async function(cardId) {
            if (!adminActionAllowed()) return;
            const existing = (appState?.disciplinaryCards || []).find(card => card.id === cardId);
            if (!existing || !confirm(`¿Eliminar la tarjeta de ${existing.playerName}?`)) return;

            const previousCards = appState.disciplinaryCards;
            appState.disciplinaryCards = previousCards.filter(card => card.id !== cardId);
            const saved = await saveToSupabase();
            if (!saved) {
                appState.disciplinaryCards = previousCards;
                showToast(`No se pudo eliminar la tarjeta de ${appState.name}. Revisa la conexión e inténtalo de nuevo.`);
                renderStats();
                return;
            }

            if (editingDisciplineCardId === cardId) resetDisciplineCardForm();
            renderStats();
            showToast(`Tarjeta eliminada de ${appState.name}.`);
        };

        // --- SISTEMA DE PLANTILLAS Y ALINEACIONES ---
        let currentTeamId = null;
        let currentMatchId = null;
        let isBracketMatchLineup = false;
        let lineupDraftMatch = null;
        let editingRosterPlayerIndex = null;
        const DEFAULT_LINEUP_FORMATIONS = [
            '4-3-3', '4-4-2', '4-2-3-1', '3-5-2', '3-4-3',
            '4-5-1', '4-1-3-2', '5-3-2', '5-4-1'
        ];
        const DEFAULT_LINEUP_POSITIONS = [
            'POR', 'DEF', 'LI', 'LD', 'MCD', 'MI', 'MC', 'MD', 'MCO', 'DC', 'EI', 'ED'
        ];

        window.closeModal = (id) => {
            if (id === 'lineup-modal') lineupDraftMatch = null;
            document.getElementById(id).classList.remove('active');
        };

        window.openRoster = (teamId) => {
            currentTeamId = teamId;
            editingRosterPlayerIndex = null;
            const team = appState.teams.find(t => t.id === teamId);
            if(!team.players) team.players = [];
            document.getElementById('roster-team-name').textContent = `Plantilla: ${team.name}`;
            document.getElementById('roster-modal').classList.add('active');
            renderPlayersList();
            renderDefaultLineupEditor();
        };

        function escapeRosterAttribute(value) {
            return String(value ?? '')
                .replace(/&/g, '&amp;')
                .replace(/"/g, '&quot;')
                .replace(/</g, '&lt;')
                .replace(/>/g, '&gt;');
        }

        function renderDefaultLineupEditor() {
            const team = appState.teams.find(t => t.id === currentTeamId);
            const container = document.getElementById('default-lineup-editor');
            if (!team || !container) return;

            const base = team.defaultLineup && typeof team.defaultLineup === 'object'
                ? team.defaultLineup
                : {};
            const starters = Array.isArray(base.starters) ? base.starters : [];
            const substitutes = Array.isArray(base.substitutes) ? base.substitutes : [];
            const formation = DEFAULT_LINEUP_FORMATIONS.includes(base.formation)
                ? base.formation
                : '4-3-3';
            const playerOptions = (selectedId) => `
                <option value="">-- Vacío --</option>
                ${(team.players || []).map(player => `
                    <option value="${escapeRosterAttribute(player.id)}" ${player.id === selectedId ? 'selected' : ''}>
                        ${escapeRosterAttribute(`${player.num || ''} ${player.name}`.trim())}
                    </option>
                `).join('')}`;
            const formationOptions = DEFAULT_LINEUP_FORMATIONS.map(value =>
                `<option value="${value}" ${formation === value ? 'selected' : ''}>${value}</option>`
            ).join('');
            const positionOptions = (selectedPosition) => `
                <option value="">Pos.</option>
                ${DEFAULT_LINEUP_POSITIONS.map(value =>
                    `<option value="${value}" ${selectedPosition === value ? 'selected' : ''}>${value}</option>`
                ).join('')}`;

            const starterRows = Array.from({ length: 11 }, (_, index) => {
                const starter = starters[index] || {};
                const currentPlayerExists = (team.players || []).some(player => player.id === starter.playerId);
                return `
                    <div class="grid grid-cols-[minmax(0,1fr)_70px] gap-2">
                        <select data-default-starter="${index}" class="min-w-0 border rounded px-2 py-1.5 text-xs">
                            ${playerOptions(currentPlayerExists ? starter.playerId : '')}
                        </select>
                        <select data-default-position="${index}" class="border rounded px-1 py-1.5 text-xs">
                            ${positionOptions(DEFAULT_LINEUP_POSITIONS.includes(starter.position) ? starter.position : '')}
                        </select>
                    </div>`;
            }).join('');
            const substituteRows = Array.from({ length: 6 }, (_, index) => {
                const substitute = substitutes[index] || {};
                const currentPlayerExists = (team.players || []).some(player => player.id === substitute.playerId);
                return `
                    <select data-default-substitute="${index}" class="w-full min-w-0 border rounded px-2 py-1.5 text-xs">
                        ${playerOptions(currentPlayerExists ? substitute.playerId : '')}
                    </select>`;
            }).join('');

            container.innerHTML = `
                <section class="rounded-lg border border-indigo-200 bg-indigo-50 p-3">
                    <div class="flex flex-wrap items-center justify-between gap-2 mb-2">
                        <div>
                            <h4 class="text-sm font-bold text-indigo-950">Alineación base / 11 titular por defecto</h4>
                            <p class="text-[11px] text-slate-600">Opcional · se usa solo al abrir partidos sin alineación guardada.</p>
                        </div>
                        <select id="default-lineup-formation" class="border border-indigo-200 rounded-md bg-white px-2 py-1.5 text-xs font-semibold">
                            ${formationOptions}
                        </select>
                    </div>
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <div>
                            <h5 class="text-[11px] font-bold uppercase text-slate-500 mb-1">Titulares (hasta 11)</h5>
                            <div class="space-y-1.5">${starterRows}</div>
                        </div>
                        <div>
                            <h5 class="text-[11px] font-bold uppercase text-slate-500 mb-1">Suplentes (hasta 6)</h5>
                            <div class="space-y-1.5">${substituteRows}</div>
                        </div>
                    </div>
                    <div class="flex justify-end gap-2 mt-3">
                        <button type="button" onclick="clearDefaultLineup()" class="px-3 py-1.5 rounded-md bg-white border border-slate-300 text-slate-600 text-xs font-semibold hover:bg-slate-100">Quitar 11 base</button>
                        <button type="button" onclick="saveDefaultLineup()" class="px-3 py-1.5 rounded-md bg-indigo-600 text-white text-xs font-bold hover:bg-indigo-700">
                            <i class="fa-solid fa-floppy-disk mr-1"></i> Guardar 11 base
                        </button>
                    </div>
                </section>`;
        }

        window.saveDefaultLineup = async () => {
            if (!adminActionAllowed()) return;
            const team = appState.teams.find(t => t.id === currentTeamId);
            if (!team) return;

            const starters = [];
            for (let index = 0; index < 11; index += 1) {
                const playerId = document.querySelector(`[data-default-starter="${index}"]`)?.value || '';
                const position = document.querySelector(`[data-default-position="${index}"]`)?.value || '';
                if (!playerId) continue;
                if (!DEFAULT_LINEUP_POSITIONS.includes(position)) {
                    showToast('Selecciona una posición para cada titular');
                    document.querySelector(`[data-default-position="${index}"]`)?.focus();
                    return;
                }
                starters.push({ playerId, position });
            }

            const substitutes = [];
            for (let index = 0; index < 6; index += 1) {
                const playerId = document.querySelector(`[data-default-substitute="${index}"]`)?.value || '';
                if (playerId) substitutes.push({ playerId });
            }

            if (!starters.length && !substitutes.length) {
                const previousDefaultLineup = team.defaultLineup;
                delete team.defaultLineup;
                const saved = await saveToSupabase();
                if (!saved) {
                    if (previousDefaultLineup !== undefined) team.defaultLineup = previousDefaultLineup;
                    showToast('No se pudo quitar la alineación base');
                    return;
                }
                renderDefaultLineupEditor();
                showToast('Alineación base eliminada');
                return;
            }

            const previousDefaultLineup = team.defaultLineup;
            team.defaultLineup = {
                formation: DEFAULT_LINEUP_FORMATIONS.includes(document.getElementById('default-lineup-formation')?.value)
                    ? document.getElementById('default-lineup-formation').value
                    : '4-3-3',
                starters,
                substitutes
            };

            const saved = await saveToSupabase();
            if (!saved) {
                if (previousDefaultLineup === undefined) delete team.defaultLineup;
                else team.defaultLineup = previousDefaultLineup;
                showToast('No se pudo guardar la alineación base');
                return;
            }
            showToast('Alineación base guardada');
        };

        window.clearDefaultLineup = async () => {
            if (!adminActionAllowed()) return;
            const team = appState.teams.find(t => t.id === currentTeamId);
            if (!team) return;
            const previousDefaultLineup = team.defaultLineup;
            delete team.defaultLineup;
            const saved = await saveToSupabase();
            if (!saved) {
                if (previousDefaultLineup !== undefined) team.defaultLineup = previousDefaultLineup;
                showToast('No se pudo quitar la alineación base');
                return;
            }
            renderDefaultLineupEditor();
            showToast('Alineación base eliminada');
        };

        function renderPlayersList() {
            const team = appState.teams.find(t => t.id === currentTeamId);
            const container = document.getElementById('players-list');
            if (!team || !container) return;

            container.innerHTML = team.players.map((p, index) => {
                const isEditing = editingRosterPlayerIndex === index;

                if (isEditing) {
                    return `
                        <div class="bg-indigo-50 border border-indigo-200 rounded-lg p-2.5 shadow-sm">
                            <div class="flex items-center gap-2">
                                <img id="edit-player-preview-${index}" src="${p.img || 'https://placehold.co/40x40/ccc/fff'}" referrerpolicy="no-referrer" class="w-10 h-10 rounded-full object-cover border bg-white shrink-0" onerror="this.src='https://placehold.co/40x40/e2e8f0/64748b?text=?'">
                                <input id="edit-player-num-${index}" type="number" value="${escapeRosterAttribute(p.num)}" placeholder="Dorsal" class="w-20 min-w-0 border border-indigo-200 bg-white rounded-md px-2 py-2 text-sm font-bold text-slate-700 focus:ring-2 focus:ring-indigo-300 focus:border-indigo-400">
                                <input id="edit-player-name-${index}" type="text" value="${escapeRosterAttribute(p.name)}" placeholder="Nombre" class="flex-1 min-w-0 border border-indigo-200 bg-white rounded-md px-3 py-2 text-sm font-semibold text-slate-800 focus:ring-2 focus:ring-indigo-300 focus:border-indigo-400">
                                <button onclick="saveEditedPlayer(${index})" class="w-9 h-9 shrink-0 rounded-md bg-emerald-600 hover:bg-emerald-700 text-white flex items-center justify-center" title="Guardar cambios">
                                    <i class="fa-solid fa-check"></i>
                                </button>
                                <button onclick="cancelEditPlayer()" class="w-9 h-9 shrink-0 rounded-md bg-slate-200 hover:bg-slate-300 text-slate-600 flex items-center justify-center" title="Cancelar">
                                    <i class="fa-solid fa-xmark"></i>
                                </button>
                            </div>
                            <div class="mt-2 flex items-center gap-2">
                                <i class="fa-solid fa-image text-indigo-400 w-5 text-center"></i>
                                <input id="edit-player-img-${index}" type="url" value="${escapeRosterAttribute(p.img)}" placeholder="URL de la foto del jugador (https://...)" oninput="previewRosterPlayerImage(${index}, this.value)" class="flex-1 min-w-0 border border-indigo-200 bg-white rounded-md px-3 py-2 text-xs text-slate-700 focus:ring-2 focus:ring-indigo-300 focus:border-indigo-400">
                                <button type="button" onclick="document.getElementById('edit-player-img-${index}').value=''; previewRosterPlayerImage(${index}, '')" class="px-2.5 h-9 rounded-md bg-white border border-slate-200 text-slate-500 hover:bg-slate-100" title="Quitar foto">
                                    <i class="fa-solid fa-eraser"></i>
                                </button>
                            </div>
                            <div class="mt-1 pl-7 text-[10px] text-slate-500">
                                Puedes cambiar únicamente la foto: el jugador conserva su ID, estadísticas, premios y alineaciones.
                            </div>
                        </div>
                    `;
                }

                return `
                    <div class="flex items-center justify-between bg-slate-50 p-2 border rounded">
                        <div class="flex items-center gap-3 min-w-0">
                            <img src="${p.img || 'https://placehold.co/40x40/ccc/fff'}" class="w-8 h-8 rounded-full object-cover border shrink-0">
                            <span class="font-bold text-slate-400 w-7 shrink-0">${p.num || '—'}</span>
                            <span class="font-semibold text-sm truncate">${p.name}</span>
                        </div>
                        <div class="flex items-center gap-1 shrink-0 ml-2">
                            <button onclick="startEditPlayer(${index})" class="text-indigo-500 hover:text-indigo-700 hover:bg-indigo-50 w-9 h-9 rounded-md flex items-center justify-center" title="Editar jugador (nombre, dorsal o foto)">
                                <i class="fa-solid fa-pen"></i>
                            </button>
                            <button onclick="removePlayer(${index})" class="text-red-500 hover:text-red-700 hover:bg-red-50 w-9 h-9 rounded-md flex items-center justify-center" title="Eliminar jugador">
                                <i class="fa-solid fa-trash"></i>
                            </button>
                        </div>
                    </div>
                `;
            }).join('');
        }

        window.previewRosterPlayerImage = (index, value) => {
            const preview = document.getElementById(`edit-player-preview-${index}`);
            if (!preview) return;
            preview.referrerPolicy = 'no-referrer';
            preview.src = (value || '').trim() || 'https://placehold.co/40x40/e2e8f0/64748b?text=?';
        };

        window.startEditPlayer = (index) => {
            editingRosterPlayerIndex = index;
            renderPlayersList();
            requestAnimationFrame(() => {
                const input = document.getElementById(`edit-player-name-${index}`);
                if (input) { input.focus(); input.select(); }
            });
        };

        window.cancelEditPlayer = () => {
            editingRosterPlayerIndex = null;
            renderPlayersList();
        };

        window.saveEditedPlayer = async (index) => {
            const team = appState.teams.find(t => t.id === currentTeamId);
            if (!team || !team.players || !team.players[index]) return;

            const player = team.players[index];
            const oldName = player.name || '';
            const nameInput = document.getElementById(`edit-player-name-${index}`);
            const numInput = document.getElementById(`edit-player-num-${index}`);
            const imgInput = document.getElementById(`edit-player-img-${index}`);
            const newName = (nameInput?.value || '').trim();
            const newNum = (numInput?.value || '').trim();
            const newImg = (imgInput?.value || '').trim();

            if (!newName) {
                showToast('El jugador debe tener un nombre');
                if (nameInput) nameInput.focus();
                return;
            }

            player.name = newName;
            player.num = newNum;
            player.img = newImg;

            // Las alineaciones guardan al jugador por ID, así que sus estadísticas se conservan.
            // Actualizamos además el texto "Sale" de sustituciones antiguas si usaba el nombre anterior.
            if (oldName && oldName !== newName) {
                const updateSubOut = (lineup) => {
                    if (!Array.isArray(lineup)) return;
                    lineup.forEach(entry => {
                        if (entry && entry.subOut === oldName) entry.subOut = newName;
                    });
                };

                (appState.matches || []).forEach(match => {
                    updateSubOut(match.lineupHome);
                    updateSubOut(match.lineupAway);
                });

                syncActiveBracketEdition();
                (appState.bracketEditions || []).forEach(edition => {
                    const bracket = edition?.data;
                    if (!bracket) return;
                    getBracketMatchEntries(bracket).forEach(({ match }) => {
                        updateSubOut(match?.lineupHome);
                        updateSubOut(match?.lineupAway);
                    });
                });
            }

            editingRosterPlayerIndex = null;
            await saveToSupabase();
            renderPlayersList();
            renderDefaultLineupEditor();
            renderStats();
            if (document.getElementById('tab-club')?.classList.contains('active')) renderClubPage();
            showToast('Jugador actualizado');
        };

        window.addNewPlayer = async () => {
            if (!adminActionAllowed()) return;

            const team = appState.teams.find(t => t.id === currentTeamId);
            const name = (document.getElementById('new-player-name').value || '').trim();
            const num = (document.getElementById('new-player-num').value || '').trim();
            const img = (document.getElementById('new-player-img').value || '').trim();
            if (!name) return showToast("Ponle nombre al jugador");

            const normalizedName = normalizeFreeAgentName(name);
            let existing = null;
            let location = null;

            for (const candidateTeam of (appState.teams || [])) {
                const found = (candidateTeam.players || []).find(player =>
                    normalizeFreeAgentName(player?.name || '') === normalizedName
                );
                if (found) {
                    existing = found;
                    location = candidateTeam;
                    break;
                }
            }

            if (!existing) {
                const found = ensureLeagueFreeAgents(appState).find(player =>
                    normalizeFreeAgentName(player?.name || '') === normalizedName
                );
                if (found) {
                    existing = found;
                    location = { id: FREE_AGENT_TEAM_ID, name: 'AGENTE LIBRE' };
                }
            }

            if (existing) {
                if (location?.id === team.id) {
                    showToast(`Ya existe ${existing.name} en ${team.name}`);
                    return;
                }

                const moveExisting = confirm(
                    `Ya existe “${existing.name}” en ${location?.name || 'otro equipo'}.\n\n` +
                    `Aceptar: mover ese jugador a ${team.name} conservando estadísticas, premios e historial.\n` +
                    `Cancelar: crear otro jugador distinto con el mismo nombre.`
                );

                if (moveExisting) {
                    removePlayerFromAllLeagueRosters(appState, existing.id);
                    team.players.push({
                        ...existing,
                        name,
                        num: num || existing.num || '',
                        img: img || existing.img || ''
                    });

                    document.getElementById('new-player-name').value = '';
                    document.getElementById('new-player-num').value = '';
                    document.getElementById('new-player-img').value = '';

                    await saveToSupabase();
                    renderPlayersList();
                    renderDefaultLineupEditor();
                    renderStats();
                    if (document.getElementById('tab-club')?.classList.contains('active')) renderClubPage();
                    showToast(`${name} movido a ${team.name} conservando su ficha`);
                    return;
                }
            }

            team.players.push({
                id: 'p_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
                name,
                num,
                img
            });

            document.getElementById('new-player-name').value = '';
            document.getElementById('new-player-num').value = '';
            document.getElementById('new-player-img').value = '';

            renderPlayersList();
            renderDefaultLineupEditor();
            await saveToSupabase();
        };

        window.removePlayer = async (index) => {
            const team = appState.teams.find(t => t.id === currentTeamId);
            if (!team || !team.players) return;
            team.players.splice(index, 1);
            editingRosterPlayerIndex = null;
            renderPlayersList();
            renderDefaultLineupEditor();
            await saveToSupabase();
            renderStats();
            if (document.getElementById('tab-club')?.classList.contains('active')) renderClubPage();
        };

        window.openLineup = (matchId, isBracket = false) => {
            currentMatchId = matchId;
            isBracketMatchLineup = isBracket;
            lineupDraftMatch = null;

            if (isBracket && !appState.bracket) appState.bracket = initDefaultBracket();
            const sourceMatch = isBracket ? appState.bracket?.[matchId] : appState.matches.find(m => m.id === matchId);
            if (!sourceMatch) return;
            lineupDraftMatch = deepClone(sourceMatch);
            const match = lineupDraftMatch;

            // Las alineaciones son históricas: un traspaso posterior no debe
            // borrar ni ocultar a quien jugó este partido.
            hydrateHistoricalLineupSnapshots(match);

            document.getElementById('lineup-modal')?.classList.add('active');

            const viewerContent = document.getElementById('lineup-viewer-content');
            const adminSections = document.querySelectorAll('#lineup-modal .lineup-admin-section');
            const modalTitle = document.getElementById('lineup-modal-title');

            if (!isAdmin) {
                if (viewerContent) viewerContent.classList.remove('hidden');
                adminSections.forEach(el => el.style.display = 'none');
                if (modalTitle) modalTitle.textContent = 'Alineación del Partido';
                renderSpectatorLineup(match);
                return;
            }

            if (viewerContent) viewerContent.classList.add('hidden');
            adminSections.forEach(el => el.style.display = '');
            if (modalTitle) modalTitle.textContent = 'Alineaciones y Estadísticas';

            if (!match.lineupHome) match.lineupHome = [];
            if (!match.lineupAway) match.lineupAway = [];
            if (!match.formationHome) match.formationHome = '4-3-3';
            if (!match.formationAway) match.formationAway = '4-3-3';

            const hTeamId = isBracketMatchLineup ? match.home : match.homeId;
            const aTeamId = isBracketMatchLineup ? match.away : match.awayId;
            const homeTeam = appState.teams.find(team => team.id === hTeamId);
            const awayTeam = appState.teams.find(team => team.id === aTeamId);

            if (!hasSavedLineup(match.lineupHome) && homeTeam?.defaultLineup) {
                match.lineupHome = createMatchLineupFromDefault(homeTeam);
                match.formationHome = getDefaultFormation(homeTeam.defaultLineup);
            }
            if (!hasSavedLineup(match.lineupAway) && awayTeam?.defaultLineup) {
                match.lineupAway = createMatchLineupFromDefault(awayTeam);
                match.formationAway = getDefaultFormation(awayTeam.defaultLineup);
            }

            renderLineupEditor('home', hTeamId, match.lineupHome, match.formationHome);
            renderLineupEditor('away', aTeamId, match.lineupAway, match.formationAway);
            drawPitch(match);
        };

        function hasSavedLineup(lineup) {
            return Array.isArray(lineup) && lineup.some(entry => !!entry?.id);
        }

        function getDefaultFormation(defaultLineup) {
            return DEFAULT_LINEUP_FORMATIONS.includes(defaultLineup?.formation)
                ? defaultLineup.formation
                : '4-3-3';
        }

        function createEmptyMatchLineupEntry() {
            return {
                id: '',
                pos: '0',
                rating: '',
                minute: '',
                subOut: '',
                goals: '',
                assists: '',
                yellows: '',
                reds: '',
                offsetX: 0,
                offsetY: 0
            };
        }

        function createMatchLineupFromDefault(team) {
            const base = team?.defaultLineup || {};
            const starters = Array.isArray(base.starters) ? base.starters : [];
            const substitutes = Array.isArray(base.substitutes) ? base.substitutes : [];
            const rosterIds = new Set((team?.players || []).map(player => player.id));
            const lineup = Array.from({ length: 17 }, createEmptyMatchLineupEntry);

            starters.slice(0, 11).forEach((starter, index) => {
                if (!starter?.playerId || !rosterIds.has(starter.playerId)) return;
                lineup[index] = {
                    ...lineup[index],
                    id: starter.playerId,
                    pos: DEFAULT_LINEUP_POSITIONS.includes(starter.position) ? starter.position : '0'
                };
            });
            substitutes.slice(0, 6).forEach((substitute, index) => {
                if (!substitute?.playerId || !rosterIds.has(substitute.playerId)) return;
                lineup[index + 11] = { ...lineup[index + 11], id: substitute.playerId };
            });

            return lineup;
        }

        window.loadDefaultLineup = (side) => {
            if (side !== 'home' && side !== 'away') return;
            const match = lineupDraftMatch;
            if (!match) return;

            const teamId = isBracketMatchLineup
                ? (side === 'home' ? match.home : match.away)
                : (side === 'home' ? match.homeId : match.awayId);
            const team = appState.teams.find(item => item.id === teamId);
            if (!team?.defaultLineup) {
                showToast('Este equipo no tiene una alineación base configurada');
                return;
            }

            const lineupKey = side === 'home' ? 'lineupHome' : 'lineupAway';
            const formationKey = side === 'home' ? 'formationHome' : 'formationAway';
            match[lineupKey] = createMatchLineupFromDefault(team);
            match[formationKey] = getDefaultFormation(team.defaultLineup);
            renderLineupEditor(side, teamId, match[lineupKey], match[formationKey]);
            window.updatePitch();
        };

        function escapeLineupText(value) {
            return String(value ?? '')
                .replace(/&/g, '&amp;')
                .replace(/</g, '&lt;')
                .replace(/>/g, '&gt;')
                .replace(/"/g, '&quot;')
                .replace(/'/g, '&#039;');
        }

        function getLineupPlayerFromAnyRoster(playerId, preferredTeam = null) {
            if (!playerId) return null;

            if (preferredTeam) {
                const preferred = (preferredTeam.players || []).find(player => player?.id === playerId);
                if (preferred) return preferred;
            }

            // Temporada activa: cualquier club.
            for (const team of (appState?.teams || [])) {
                const found = (team.players || []).find(player => player?.id === playerId);
                if (found) return found;
            }

            // Agente Libre de la temporada activa.
            const activeFree = ensureLeagueFreeAgents(appState).find(player => player?.id === playerId);
            if (activeFree) return activeFree;

            // Cualquier temporada histórica.
            for (const league of (rootState?.leagues || [])) {
                for (const team of (league.teams || [])) {
                    const found = (team.players || []).find(player => player?.id === playerId);
                    if (found) return found;
                }

                const free = ensureLeagueFreeAgents(league).find(player => player?.id === playerId);
                if (free) return free;
            }

            return null;
        }

        function getLineupPlayerFromTransferHistory(playerId) {
            if (!playerId) return null;

            for (const league of (rootState?.leagues || [])) {
                const transfer = [...(league.transfers || [])]
                    .filter(item => item?.playerId === playerId)
                    .sort((a, b) =>
                        (new Date(b.announcedAt || b.createdAt || 0).getTime() || 0) -
                        (new Date(a.announcedAt || a.createdAt || 0).getTime() || 0)
                    )
                    .find(item => item?.playerName || item?.playerImg);

                if (transfer) {
                    return {
                        id: playerId,
                        name: transfer.playerName || 'Jugador',
                        img: transfer.playerImg || '',
                        num: ''
                    };
                }
            }

            return null;
        }

        function resolveHistoricalLineupPlayer(entry, preferredTeam = null) {
            if (!entry?.id) return null;

            // Si el partido ya tiene snapshot, ese dato manda: es la fotografía
            // histórica del futbolista en ese encuentro.
            const frozenName = String(entry.playerName || '').trim();
            const frozenImg = String(entry.playerImg || '').trim();
            const frozenNum = entry.playerNum ?? '';

            const rosterPlayer =
                getLineupPlayerFromAnyRoster(entry.id, preferredTeam) ||
                getLineupPlayerFromTransferHistory(entry.id) ||
                null;

            return {
                id: entry.id,
                name: frozenName || rosterPlayer?.name || 'Jugador histórico',
                img: frozenImg || rosterPlayer?.img || '',
                num: frozenNum !== '' && frozenNum !== null && frozenNum !== undefined
                    ? frozenNum
                    : (rosterPlayer?.num ?? '')
            };
        }

        function hydrateHistoricalLineupSnapshots(match) {
            if (!match) return false;

            const hTeamId = isBracketMatchLineup ? match.home : match.homeId;
            const aTeamId = isBracketMatchLineup ? match.away : match.awayId;
            const hTeam = (appState?.teams || []).find(team => team.id === hTeamId) || null;
            const aTeam = (appState?.teams || []).find(team => team.id === aTeamId) || null;

            let changed = false;

            const hydrateSide = (lineup, team) => {
                if (!Array.isArray(lineup)) return;

                lineup.forEach(entry => {
                    if (!entry?.id) return;
                    const player = resolveHistoricalLineupPlayer(entry, team);
                    if (!player) return;

                    if (!String(entry.playerName || '').trim() && player.name) {
                        entry.playerName = player.name;
                        changed = true;
                    }
                    if (!String(entry.playerImg || '').trim() && player.img) {
                        entry.playerImg = player.img;
                        changed = true;
                    }
                    if (
                        (entry.playerNum === undefined || entry.playerNum === null || entry.playerNum === '') &&
                        player.num !== undefined && player.num !== null && player.num !== ''
                    ) {
                        entry.playerNum = player.num;
                        changed = true;
                    }
                });
            };

            hydrateSide(match.lineupHome, hTeam);
            hydrateSide(match.lineupAway, aTeam);

            return changed;
        }

        function renderSpectatorLineup(match) {
            const hTeamId = isBracketMatchLineup ? match.home : match.homeId;
            const aTeamId = isBracketMatchLineup ? match.away : match.awayId;
            const hTeam = appState.teams.find(t => t.id === hTeamId) || { players: [], name: 'Equipo Local', logo: '' };
            const aTeam = appState.teams.find(t => t.id === aTeamId) || { players: [], name: 'Equipo Visitante', logo: '' };

            const homeLineup = Array.isArray(match.lineupHome) ? match.lineupHome : [];
            const awayLineup = Array.isArray(match.lineupAway) ? match.lineupAway : [];

            let hScore = isBracketMatchLineup ? match.hScore : match.homeGoals;
            let aScore = isBracketMatchLineup ? match.aScore : match.awayGoals;
            hScore = (hScore !== null && hScore !== undefined && hScore !== '') ? hScore : '-';
            aScore = (aScore !== null && aScore !== undefined && aScore !== '') ? aScore : '-';

            const scoreEl = document.getElementById('lineup-viewer-score');
            if (scoreEl) {
                scoreEl.innerHTML = `
                    <div class="max-w-2xl mx-auto flex items-center justify-center gap-4 sm:gap-7 bg-slate-950/55 border border-slate-700 rounded-2xl p-4">
                        <div class="flex-1 min-w-0 flex items-center justify-end gap-3">
                            <span class="text-white font-black text-sm sm:text-lg truncate">${escapeLineupText(hTeam.name)}</span>
                            <img src="${escapeLineupText(hTeam.logo || '')}" referrerpolicy="no-referrer" class="w-10 h-10 sm:w-12 sm:h-12 object-contain bg-white rounded-full border border-slate-600" onerror="this.style.visibility='hidden'">
                        </div>
                        <div class="text-white font-black text-2xl sm:text-3xl tracking-wider whitespace-nowrap">${escapeLineupText(hScore)} - ${escapeLineupText(aScore)}</div>
                        <div class="flex-1 min-w-0 flex items-center gap-3">
                            <img src="${escapeLineupText(aTeam.logo || '')}" referrerpolicy="no-referrer" class="w-10 h-10 sm:w-12 sm:h-12 object-contain bg-white rounded-full border border-slate-600" onerror="this.style.visibility='hidden'">
                            <span class="text-white font-black text-sm sm:text-lg truncate">${escapeLineupText(aTeam.name)}</span>
                        </div>
                    </div>`;
            }

            const formationHomeEl = document.getElementById('spectator-formation-home');
            const formationAwayEl = document.getElementById('spectator-formation-away');
            if (formationHomeEl) formationHomeEl.textContent = match.formationHome || '4-3-3';
            if (formationAwayEl) formationAwayEl.textContent = match.formationAway || '4-3-3';

            const renderSpectatorPitchSide = (lineup, team, elementId) => {
                const lines = { 1: [], 2: [], 3: [], 4: [] };

                (lineup || []).forEach(entry => {
                    if (!entry || !entry.id) return;

                    let lineNum = 0;
                    if (entry.pos === '1' || entry.pos === 'POR') lineNum = 1;
                    else if (entry.pos === '2' || ['DEF','LI','LD'].includes(entry.pos)) lineNum = 2;
                    else if (entry.pos === '3' || ['MCD','MI','MC','MD','MCO'].includes(entry.pos)) lineNum = 3;
                    else if (entry.pos === '4' || ['DC','EI','ED'].includes(entry.pos)) lineNum = 4;

                    if (lineNum > 0) {
                        const player = resolveHistoricalLineupPlayer(entry, team);
                        if (player) lines[lineNum].push({ ...player, ...entry });
                    }
                });

                let html = '';
                for (let i = 1; i <= 4; i++) {
                    if (!lines[i].length) continue;

                    html += `<div class="tactical-line">` + lines[i].map(p => {
                        const goals = p.goals ? parseInt(p.goals, 10) : 0;
                        const assists = p.assists ? parseInt(p.assists, 10) : 0;
                        let badges = '';

                        if (goals > 0) {
                            badges += `<span class="text-yellow-300 ml-1" title="Gol"><i class="fa-solid fa-futbol"></i>${goals > 1 ? goals : ''}</span>`;
                        }
                        if (assists > 0) {
                            badges += `<span class="text-blue-300 ml-1" title="Asistencia"><i class="fa-solid fa-handshake-angle"></i>${assists > 1 ? assists : ''}</span>`;
                        }

                        const lastName = String(p.name || '').trim().split(/\s+/).pop() || '';
                        const rating = p.rating !== '' && p.rating !== null && p.rating !== undefined && !Number.isNaN(Number(p.rating))
                            ? Number(p.rating).toFixed(1)
                            : '';

                        return `
                            <div class="player-node" style="transform: translate3d(${Number(p.offsetX) || 0}px, ${Number(p.offsetY) || 0}px, 0); cursor:default;">
                                <img src="${escapeLineupText(p.img || 'https://placehold.co/40x40/ccc/fff')}"
                                     referrerpolicy="no-referrer"
                                     class="player-face"
                                     onerror="this.src='https://placehold.co/40x40/e2e8f0/64748b?text=?'">
                                ${rating ? `<div class="player-rating ${getRatingClass(p.rating)}">${escapeLineupText(rating)}</div>` : ''}
                                <div class="player-name-plate">
                                    <span>${escapeLineupText(lastName)}</span>${badges}
                                </div>
                            </div>`;
                    }).join('') + `</div>`;
                }

                const el = document.getElementById(elementId);
                if (el) {
                    el.innerHTML = html || `<div class="w-full h-full flex items-center justify-center text-slate-500 text-xs">Sin alineación publicada</div>`;
                }
            };

            renderSpectatorPitchSide(homeLineup, hTeam, 'spectator-pitch-home');
            renderSpectatorPitchSide(awayLineup, aTeam, 'spectator-pitch-away');

            const renderTeam = (team, lineup) => {
                const selected = (lineup || [])
                    .filter(entry => entry && entry.id)
                    .map(entry => ({
                        entry,
                        player: resolveHistoricalLineupPlayer(entry, team)
                    }))
                    .filter(item => !!item.player);

                const rows = selected.length
                    ? selected.map(({ entry, player }) => {
                        const pos = entry.pos && entry.pos !== '0' ? entry.pos : 'SUP';
                        const goals = entry.goals !== '' && entry.goals !== null && entry.goals !== undefined ? entry.goals : '0';
                        const assists = entry.assists !== '' && entry.assists !== null && entry.assists !== undefined ? entry.assists : '0';
                        const rating = entry.rating !== '' && entry.rating !== null && entry.rating !== undefined && !Number.isNaN(Number(entry.rating))
                            ? Number(entry.rating).toFixed(1)
                            : '-';

                        return `
                            <div class="grid grid-cols-[minmax(0,1fr)_62px_52px_52px_62px] gap-2 items-center px-3 py-2.5 border-t border-slate-700/80">
                                <div class="min-w-0 flex items-center gap-2">
                                    <img src="${escapeLineupText(player.img || '')}" referrerpolicy="no-referrer" class="w-8 h-8 rounded-full object-cover bg-slate-700 border border-slate-600 shrink-0" onerror="this.style.display='none'">
                                    <span class="text-white text-sm font-semibold truncate">${escapeLineupText(player.name)}</span>
                                </div>
                                <div class="text-center text-xs font-bold text-slate-300">${escapeLineupText(pos)}</div>
                                <div class="text-center text-xs font-bold text-slate-200">${escapeLineupText(goals)}</div>
                                <div class="text-center text-xs font-bold text-slate-200">${escapeLineupText(assists)}</div>
                                <div class="text-center">
                                    <span class="${getRatingClass(entry.rating)} inline-flex min-w-[42px] justify-center rounded-md px-2 py-1 text-xs font-black">${escapeLineupText(rating)}</span>
                                </div>
                            </div>`;
                    }).join('')
                    : `<div class="px-4 py-8 text-center text-sm text-slate-400 border-t border-slate-700">No hay jugadores publicados para este equipo.</div>`;

                return `
                    <section class="bg-slate-800 border border-slate-700 rounded-xl overflow-hidden shadow-lg">
                        <div class="flex items-center gap-3 p-3.5 bg-slate-950/45">
                            <img src="${escapeLineupText(team.logo || '')}" referrerpolicy="no-referrer" class="w-9 h-9 object-contain bg-white rounded-full border border-slate-600" onerror="this.style.visibility='hidden'">
                            <h4 class="text-white font-black text-base truncate">${escapeLineupText(team.name)}</h4>
                        </div>
                        <div class="grid grid-cols-[minmax(0,1fr)_62px_52px_52px_62px] gap-2 px-3 py-2 bg-slate-900 text-[9px] sm:text-[10px] font-black uppercase tracking-wide text-slate-400">
                            <div>Jugador</div>
                            <div class="text-center">Pos.</div>
                            <div class="text-center">Gol</div>
                            <div class="text-center">Asi.</div>
                            <div class="text-center">Nota</div>
                        </div>
                        ${rows}
                    </section>`;
            };

            const teamsEl = document.getElementById('lineup-viewer-teams');
            if (teamsEl) {
                teamsEl.innerHTML = renderTeam(hTeam, homeLineup) + renderTeam(aTeam, awayLineup);
            }
        }

        function getRatingClass(rating) {
            if(!rating) return 'bg-slate-600 text-slate-300';
            const val = parseFloat(rating);
            if(val >= 8.0) return 'rating-blue';
            if(val >= 7.0) return 'rating-green';
            if(val >= 6.0) return 'rating-yellow';
            return 'rating-red';
        }

        function drawPitch(match) {
            const hTeamId = isBracketMatchLineup ? match.home : match.homeId;
            const aTeamId = isBracketMatchLineup ? match.away : match.awayId;
            const hTeam = appState.teams.find(t => t.id === hTeamId) || {players:[], name: 'Equipo Local', logo: ''};
            const aTeam = appState.teams.find(t => t.id === aTeamId) || {players:[], name: 'Equipo Visitante', logo: ''};
            
            let hScore = isBracketMatchLineup ? match.hScore : match.homeGoals;
            let aScore = isBracketMatchLineup ? match.aScore : match.awayGoals;
            hScore = (hScore !== null && hScore !== undefined && hScore !== '') ? hScore : '-';
            aScore = (aScore !== null && aScore !== undefined && aScore !== '') ? aScore : '-';
            
            const scoreboardEl = document.getElementById('lineup-scoreboard');
            if(scoreboardEl) {
                scoreboardEl.innerHTML = `
                    <div class="flex items-center gap-3 flex-1 justify-end">
                        <span class="font-bold text-xl text-right hidden sm:block text-white">${hTeam.name}</span>
                        <img src="${hTeam.logo}" class="w-12 h-12 object-contain bg-slate-100 rounded-full border border-slate-600" onerror="this.src='https://placehold.co/48x48/ccc/fff'">
                    </div>
                    <div class="flex flex-col items-center justify-center mx-4">
                        <div class="text-4xl font-black text-white tracking-widest bg-slate-800/80 px-4 py-1 rounded-lg border border-slate-700">${hScore} - ${aScore}</div>
                        <div class="text-[10px] text-slate-400 font-bold uppercase mt-1 tracking-widest">${(hScore !== '-' && aScore !== '-') ? 'Terminado' : 'Pendiente'}</div>
                    </div>
                    <div class="flex items-center gap-3 flex-1 justify-start">
                        <img src="${aTeam.logo}" class="w-12 h-12 object-contain bg-slate-100 rounded-full border border-slate-600" onerror="this.src='https://placehold.co/48x48/ccc/fff'">
                        <span class="font-bold text-xl text-left hidden sm:block text-white">${aTeam.name}</span>
                    </div>
                `;
            }

            document.getElementById('formation-display-home').textContent = match.formationHome || '4-3-3';
            document.getElementById('formation-display-away').textContent = match.formationAway || '4-3-3';
            

            const normalizeSpectatorEventText = (value) => String(value || '')
                .normalize('NFD')
                .replace(/[\u0300-\u036f]/g, '')
                .trim()
                .toLowerCase();

            const findSubstitutionForStarter = (entry, lineup, player) => {
                if (!entry?.id || !Array.isArray(lineup)) return null;
                const playerFullName = normalizeSpectatorEventText(player?.name || entry?.playerName || '');
                const playerLastName = normalizeSpectatorEventText((player?.name || entry?.playerName || '').split(' ').pop());
                return lineup.find(candidate => {
                    if (!candidate || candidate.pos !== '0' || !candidate.minute || !candidate.subOut) return false;
                    const subOut = normalizeSpectatorEventText(candidate.subOut);
                    return !!subOut && (subOut === playerFullName || subOut === playerLastName);
                }) || null;
            };

            const renderSpectatorEventBadges = ({ entry, player, lineup, compact = false }) => {
                const goals = parseInt(entry?.goals || 0, 10) || 0;
                const assists = parseInt(entry?.assists || 0, 10) || 0;
                const yellows = parseInt(entry?.yellows || 0, 10) || 0;
                const reds = parseInt(entry?.reds || 0, 10) || 0;
                const subMinute = String(entry?.minute || '').trim();
                const wasSubbedOut = findSubstitutionForStarter(entry, lineup, player);
                const subOutMinute = String(wasSubbedOut?.minute || '').trim();

                const left = [];
                const right = [];

                if (yellows > 0) {
                    left.push(`<span class="spectator-event-chip yellow" title="Tarjeta amarilla${yellows > 1 ? ` x${yellows}` : ''}">${yellows > 1 ? `x${yellows}` : '&nbsp;'}</span>`);
                }
                if (reds > 0) {
                    left.push(`<span class="spectator-event-chip red" title="Tarjeta roja${reds > 1 ? ` x${reds}` : ''}">${reds > 1 ? `x${reds}` : '&nbsp;'}</span>`);
                }

                if (goals > 0) {
                    right.push(`<span class="spectator-event-chip goal" title="Gol${goals > 1 ? `es: ${goals}` : ''}"><i class="fa-solid fa-futbol"></i>${goals > 1 ? `<span>${goals}</span>` : ''}</span>`);
                }
                if (assists > 0) {
                    right.push(`<span class="spectator-event-chip assist" title="Asistencia${assists > 1 ? `s: ${assists}` : ''}"><i class="fa-solid fa-handshake-angle"></i>${assists > 1 ? `<span>${assists}</span>` : ''}</span>`);
                }
                if (subMinute) {
                    right.push(`<span class="spectator-event-chip sub-in" title="Ingresó al ${subMinute}'"><i class="fa-solid fa-arrow-right"></i><span>${subMinute}'</span></span>`);
                } else if (subOutMinute) {
                    right.push(`<span class="spectator-event-chip sub-out" title="Sustituido al ${subOutMinute}'"><i class="fa-solid fa-arrow-left"></i><span>${subOutMinute}'</span></span>`);
                }

                if (compact) {
                    return {
                        leftHtml: left.join(''),
                        rightHtml: right.join(''),
                        subMinute,
                        subOutMinute,
                        wasSubbedOut
                    };
                }

                return `
                    ${left.length ? `<div class="spectator-event-stack">${left.join('')}</div>` : ''}
                    ${right.length ? `<div class="spectator-event-right">${right.join('')}</div>` : ''}
                `;
            };

            const renderSide = (lineup, team, elementId, sideName) => {
                const lines = { 1: [], 2: [], 3: [], 4: [] }; 
                lineup.forEach(entry => {
                    let lineNum = 0;
                    if(entry.pos === '1' || entry.pos === 'POR') lineNum = 1;
                    else if(entry.pos === '2' || ['DEF','LI','LD'].includes(entry.pos)) lineNum = 2;
                    else if(entry.pos === '3' || ['MCD','MI','MC','MD','MCO'].includes(entry.pos)) lineNum = 3;
                    else if(entry.pos === '4' || ['DC','EI','ED'].includes(entry.pos)) lineNum = 4;
                    
                    if(lineNum > 0) {
                        const p = resolveHistoricalLineupPlayer(entry, team);
                        if(p) lines[lineNum].push({...p, ...entry});
                    }
                });

                let html = '';
                for(let i = 1; i <= 4; i++) {
                    if(lines[i].length === 0) continue;
                    html += `<div class="tactical-line">` + lines[i].map(p => {
                        const eventMarkers = renderSpectatorEventBadges({ entry: p, player: p, lineup: lineup });
                        
                        return `
                        <div class="player-node" data-id="${p.id}" data-side="${sideName}" style="transform: translate3d(${p.offsetX || 0}px, ${p.offsetY || 0}px, 0)">
                            ${eventMarkers}
                            <img src="${p.img || 'https://placehold.co/40x40/ccc/fff'}" referrerpolicy="no-referrer" class="player-face" onerror="this.onerror=null;this.src='https://placehold.co/40x40/e2e8f0/64748b?text=?'">
                            ${p.rating ? `<div class="player-rating ${getRatingClass(p.rating)}">${parseFloat(p.rating).toFixed(1)}</div>` : ''}
                            <div class="player-name-plate"><span>${p.num} ${p.name.split(' ').pop()}</span></div>
                        </div>
                    `}).join('') + `</div>`;
                }
                document.getElementById(elementId).innerHTML = html;
            };

            const renderSubs = (lineup, team, elementId) => {
                const subs = lineup.filter(entry => entry.pos === '0' && entry.id);
                let html = subs.map(entry => {
                    const p = resolveHistoricalLineupPlayer(entry, team);
                    if(!p) return '';
                    const eventBadges = renderSpectatorEventBadges({ entry, player: p, lineup, compact: true });
                    
                    return `
                    <div class="flex items-center justify-between bg-slate-800/80 p-2 rounded border border-slate-700">
                        <div class="flex items-center gap-3 min-w-0">
                            <div class="relative flex-shrink-0">
                                ${eventBadges.leftHtml ? `<div class="spectator-event-stack">${eventBadges.leftHtml}</div>` : ''}
                                ${eventBadges.rightHtml ? `<div class="spectator-event-right">${eventBadges.rightHtml}</div>` : ''}
                                <img src="${p.img || 'https://placehold.co/40x40/ccc/fff'}" referrerpolicy="no-referrer" class="w-10 h-10 rounded-full border border-slate-500 object-cover bg-white" onerror="this.onerror=null;this.src='https://placehold.co/40x40/e2e8f0/64748b?text=?'">
                            </div>
                            <div class="flex flex-col text-left min-w-0">
                                <span class="text-white text-[13px] font-semibold truncate">${p.num} ${p.name}</span>
                                <div class="spectator-subs-note">
                                    ${entry.minute ? `<span class="spectator-event-chip sub-in" title="Ingresó al ${entry.minute}'"><i class="fa-solid fa-arrow-right"></i><span>${entry.minute}'</span></span>` : ''}
                                    ${entry.subOut ? `<span class="text-[10px] text-slate-400 font-medium">Sale por: <span class="text-slate-200">${entry.subOut}</span></span>` : ''}
                                </div>
                            </div>
                        </div>
                        <div class="${getRatingClass(entry.rating)} font-bold text-[12px] px-2 py-0.5 rounded shadow-sm flex-shrink-0">${entry.rating ? parseFloat(entry.rating).toFixed(1) : '-'}</div>
                    </div>
                    `;
                }).join('');
                document.getElementById(elementId).innerHTML = html;
            };

            renderSide(match.lineupHome, hTeam, 'pitch-home', 'home');
            renderSide(match.lineupAway, aTeam, 'pitch-away', 'away');
            renderSubs(match.lineupHome, hTeam, 'subs-home');
            renderSubs(match.lineupAway, aTeam, 'subs-away');
        }

        function renderLineupEditor(side, teamId, currentLineup, currentFormation) {
            const team = appState.teams.find(t => t.id === teamId) || { players: [], name: 'Esperando rival...' };
            const rosterIds = new Set((team.players || []).map(player => player.id));

            const hasDefaultLineup = !!team.defaultLineup;
            let html = `<div class="flex justify-between items-center gap-2 mb-2 border-b border-slate-600 pb-1">
                            <h4 class="font-bold truncate flex-1 min-w-0">${escapeLineupText(team.name)}</h4>
                            <div class="flex items-center gap-1 shrink-0">
                            <button type="button" onclick="loadDefaultLineup('${side}')" ${hasDefaultLineup ? '' : 'disabled'} class="rounded px-1.5 py-1 text-[9px] sm:px-2 sm:text-[10px] font-bold whitespace-nowrap ${hasDefaultLineup ? 'bg-indigo-600 hover:bg-indigo-500 text-white' : 'bg-slate-700 text-slate-400 cursor-not-allowed'}">Cargar 11 base</button>
                            <select class="bg-slate-900 border border-slate-600 rounded text-xs text-white p-1 formation-select" data-side="${side}" onchange="updatePitch()">
                                <option value="4-3-3" ${currentFormation==='4-3-3'?'selected':''}>4-3-3</option><option value="4-4-2" ${currentFormation==='4-4-2'?'selected':''}>4-4-2</option>
                                <option value="4-2-3-1" ${currentFormation==='4-2-3-1'?'selected':''}>4-2-3-1</option><option value="3-5-2" ${currentFormation==='3-5-2'?'selected':''}>3-5-2</option>
                                <option value="3-4-3" ${currentFormation==='3-4-3'?'selected':''}>3-4-3</option><option value="4-5-1" ${currentFormation==='4-5-1'?'selected':''}>4-5-1</option>
                                <option value="4-1-3-2" ${currentFormation==='4-1-3-2'?'selected':''}>4-1-3-2</option><option value="5-3-2" ${currentFormation==='5-3-2'?'selected':''}>5-3-2</option>
                                <option value="5-4-1" ${currentFormation==='5-4-1'?'selected':''}>5-4-1</option>
                            </select>
                            </div>
                        </div>
                        <div class="flex gap-1 text-[8px] sm:text-[9px] font-bold text-slate-400 mb-1">
                            <div class="w-[20%]">JUGADOR (11 Tit + 6 Sup)</div><div class="w-[9%]">POS</div><div class="w-[8%]">NOTA</div><div class="w-[8%]">MIN</div><div class="w-[15%]">SALE</div><div class="w-[10%]">GOL</div><div class="w-[10%]">ASI</div><div class="w-[10%]">TA</div><div class="w-[10%]">TR</div>
                        </div>`;

            for(let i=0; i<17; i++) {
                const data = currentLineup[i] || {
                    id: '', pos: '0', rating: '', minute: '', subOut: '',
                    goals: '', assists: '', yellows: '', reds: ''
                };
                const isSub = i >= 11;
                const bgColor = isSub ? 'bg-slate-900/60 text-slate-300' : 'bg-slate-900 text-white';

                const historicalPlayer = data.id && !rosterIds.has(data.id)
                    ? resolveHistoricalLineupPlayer(data, team)
                    : null;

                const historicalPlayerOption = historicalPlayer
                    ? `<option value="${escapeLineupText(data.id)}" selected>↶ ${escapeLineupText(`${historicalPlayer.num || ''} ${historicalPlayer.name}`.trim())} · HIST.</option>`
                    : '';

                const rosterPlayerOptions = (team.players || []).map(player =>
                    `<option value="${escapeLineupText(player.id)}" ${player.id===data.id?'selected':''}>${escapeLineupText(`${player.num || ''} ${player.name}`.trim())}</option>`
                ).join('');

                const subOutExists = !data.subOut || (team.players || []).some(player => player.name === data.subOut);
                const historicalSubOutOption = data.subOut && !subOutExists
                    ? `<option value="${escapeLineupText(data.subOut)}" selected>↶ ${escapeLineupText(String(data.subOut).split(' ').pop())} · HIST.</option>`
                    : '';

                html += `
                <div class="flex gap-1 mb-1" data-lineup-row="${side}" data-index="${i}">
                    <select class="w-[20%] ${bgColor} border border-slate-700 rounded p-1 text-[10px] sm:text-[11px] row-id" onchange="updatePitch()">
                        <option value="">- ${isSub ? 'Suplente' : 'Titular'} -</option>
                        ${historicalPlayerOption}
                        ${rosterPlayerOptions}
                    </select>
                    <select class="w-[9%] ${bgColor} border border-slate-700 rounded p-1 text-[10px] sm:text-[11px] row-pos" onchange="updatePitch()">
                        <option value="0" ${data.pos=='0'?'selected':''}>No</option>
                        <option value="POR" ${data.pos=='POR'||data.pos=='1'?'selected':''}>POR</option>
                        <option value="DEF" ${data.pos=='DEF'||data.pos=='2'?'selected':''}>DEF</option>
                        <option value="LI" ${data.pos=='LI'?'selected':''}>LI</option>
                        <option value="LD" ${data.pos=='LD'?'selected':''}>LD</option>
                        <option value="MCD" ${data.pos=='MCD'?'selected':''}>MCD</option>
                        <option value="MI" ${data.pos=='MI'?'selected':''}>MI</option>
                        <option value="MC" ${data.pos=='MC'||data.pos=='3'?'selected':''}>MC</option>
                        <option value="MD" ${data.pos=='MD'?'selected':''}>MD</option>
                        <option value="MCO" ${data.pos=='MCO'?'selected':''}>MCO</option>
                        <option value="DC" ${data.pos=='DC'||data.pos=='4'?'selected':''}>DC</option>
                        <option value="EI" ${data.pos=='EI'?'selected':''}>EI</option>
                        <option value="ED" ${data.pos=='ED'?'selected':''}>ED</option>
                    </select>
                    <input type="number" step="0.1" class="w-[8%] ${bgColor} border border-slate-700 rounded p-1 text-[10px] sm:text-[11px] row-rating" placeholder="Nota" value="${escapeLineupText(data.rating)}" onchange="updatePitch()">
                    <input type="number" class="w-[8%] ${bgColor} border border-slate-700 rounded p-1 text-[10px] sm:text-[11px] row-min" placeholder="Min" value="${escapeLineupText(data.minute)}" onchange="updatePitch()">
                    <select class="w-[15%] ${bgColor} border border-slate-700 rounded p-1 text-[10px] sm:text-[11px] row-subout" onchange="updatePitch()">
                        <option value="">-</option>
                        ${historicalSubOutOption}
                        ${(team.players || []).map(player => `<option value="${escapeLineupText(player.name)}" ${player.name===data.subOut?'selected':''}>${escapeLineupText(player.name.split(' ').pop())}</option>`).join('')}
                    </select>
                    <input type="number" min="0" class="w-[10%] ${bgColor} border border-slate-700 rounded p-1 text-[10px] sm:text-[11px] row-goals" placeholder="Goles" value="${escapeLineupText(data.goals || '')}" onchange="updatePitch()">
                    <input type="number" min="0" class="w-[10%] ${bgColor} border border-slate-700 rounded p-1 text-[10px] sm:text-[11px] row-assists" placeholder="Asist" value="${escapeLineupText(data.assists || '')}" onchange="updatePitch()">
                    <input type="number" min="0" class="w-[10%] ${bgColor} border border-slate-700 rounded p-1 text-[10px] sm:text-[11px] row-yellows" placeholder="TA" value="${escapeLineupText(data.yellows || '')}" onchange="updatePitch()">
                    <input type="number" min="0" class="w-[10%] ${bgColor} border border-slate-700 rounded p-1 text-[10px] sm:text-[11px] row-reds" placeholder="TR" value="${escapeLineupText(data.reds || '')}" onchange="updatePitch()">
                </div>`;
            }

            document.getElementById(`editor-${side}`).innerHTML = html;
        }

        window.updatePitch = () => {
            const match = lineupDraftMatch;
            if (!match) return;

            const hTeamId = isBracketMatchLineup ? match.home : match.homeId;
            const aTeamId = isBracketMatchLineup ? match.away : match.awayId;

            const parseSide = (side, teamId) => {
                const rows = document.querySelectorAll(`[data-lineup-row="${side}"]`);
                const lineup = [];
                const oldLineup = side === 'home' ? (match.lineupHome || []) : (match.lineupAway || []);
                const team = appState.teams.find(t => t.id === teamId) || { players: [] };

                rows.forEach(row => {
                    const idVal = row.querySelector('.row-id').value;
                    const rowIndex = Number(row.dataset.index);

                    const sameIndexEntry = oldLineup[rowIndex];
                    const oldEntry = (
                        sameIndexEntry?.id === idVal
                            ? sameIndexEntry
                            : oldLineup.find(entry => entry?.id === idVal)
                    ) || null;

                    let snapshotPlayer = null;

                    if (idVal) {
                        const currentRosterPlayer = (team.players || []).find(player => player.id === idVal);

                        if (oldEntry?.id === idVal && (
                            oldEntry.playerName || oldEntry.playerImg ||
                            oldEntry.playerNum !== undefined
                        )) {
                            snapshotPlayer = resolveHistoricalLineupPlayer(oldEntry, team);
                        } else if (currentRosterPlayer) {
                            snapshotPlayer = currentRosterPlayer;
                        } else {
                            snapshotPlayer = resolveHistoricalLineupPlayer({ id: idVal }, team);
                        }
                    }

                    lineup.push({
                        id: idVal,
                        playerName: idVal ? (snapshotPlayer?.name || oldEntry?.playerName || '') : '',
                        playerImg: idVal ? (snapshotPlayer?.img || oldEntry?.playerImg || '') : '',
                        playerNum: idVal
                            ? (
                                snapshotPlayer?.num !== undefined && snapshotPlayer?.num !== null
                                    ? snapshotPlayer.num
                                    : (oldEntry?.playerNum ?? '')
                            )
                            : '',
                        pos: row.querySelector('.row-pos').value,
                        rating: row.querySelector('.row-rating').value,
                        minute: row.querySelector('.row-min').value,
                        subOut: row.querySelector('.row-subout').value,
                        goals: row.querySelector('.row-goals').value,
                        assists: row.querySelector('.row-assists').value,
                        yellows: row.querySelector('.row-yellows').value,
                        reds: row.querySelector('.row-reds').value,
                        offsetX: oldEntry ? oldEntry.offsetX : 0,
                        offsetY: oldEntry ? oldEntry.offsetY : 0
                    });
                });

                return lineup;
            };

            match.lineupHome = parseSide('home', hTeamId);
            match.lineupAway = parseSide('away', aTeamId);

            const homeFormation = document.querySelector('.formation-select[data-side="home"]');
            const awayFormation = document.querySelector('.formation-select[data-side="away"]');

            if (homeFormation) match.formationHome = homeFormation.value;
            if (awayFormation) match.formationAway = awayFormation.value;

            drawPitch(match);
        };

        function commitBracketLineupToConfirmedSnapshot(matchId) {
            if (!appState || !matchId) return false;

            const edition = (appState.bracketEditions || []).find(
                item => item.id === appState.activeBracketId
            );
            const draftMatch = appState.bracket?.[matchId];
            if (!edition || !draftMatch) return false;

            const committed = deepClone(
                getCommittedBracketSnapshot(appState, edition) ||
                buildBracketCommittedSnapshot(edition)
            );
            if (!committed?.data?.[matchId]) return false;

            committed.data[matchId].lineupHome = deepClone(draftMatch.lineupHome || []);
            committed.data[matchId].lineupAway = deepClone(draftMatch.lineupAway || []);
            committed.data[matchId].formationHome = draftMatch.formationHome || '4-3-3';
            committed.data[matchId].formationAway = draftMatch.formationAway || '4-3-3';

            setCommittedBracketSnapshot(appState, edition, committed);
            return true;
        }

        window.saveAndCloseLineup = async () => {
            window.updatePitch();

            const sourceMatch = isBracketMatchLineup
                ? appState.bracket?.[currentMatchId]
                : appState.matches.find(match => match.id === currentMatchId);
            if (!sourceMatch || !lineupDraftMatch) {
                showToast('No se encontró el borrador de la alineación');
                return;
            }
            hydrateHistoricalLineupSnapshots(lineupDraftMatch);

            const lineupFields = ['lineupHome', 'lineupAway', 'formationHome', 'formationAway'];
            const previousLineupFields = {};
            lineupFields.forEach(field => {
                previousLineupFields[field] = sourceMatch[field];
                sourceMatch[field] = deepClone(lineupDraftMatch[field]);
            });

            if (isBracketMatchLineup) {
                // El botón del modal guarda solo la alineación del partido.
                // Marcadores/MVP/equipos que sigan pendientes NO se confirman.
                commitBracketLineupToConfirmedSnapshot(currentMatchId);
                const saved = await saveToSupabase();

                if (!saved) {
                    lineupFields.forEach(field => {
                        if (previousLineupFields[field] === undefined) delete sourceMatch[field];
                        else sourceMatch[field] = previousLineupFields[field];
                    });
                    commitBracketLineupToConfirmedSnapshot(currentMatchId);
                    showToast("No se pudo guardar la alineación");
                    return;
                }

                closeModal('lineup-modal');
                showToast("Alineación guardada. Los demás cambios de la eliminatoria siguen pendientes.");
                renderStats();
                return;
            }

            const saved = await saveToSupabase();
            if (!saved) {
                lineupFields.forEach(field => {
                    if (previousLineupFields[field] === undefined) delete sourceMatch[field];
                    else sourceMatch[field] = previousLineupFields[field];
                });
                showToast("No se pudo guardar la alineación");
                return;
            }
            closeModal('lineup-modal');
            showToast("Alineaciones y estadísticas guardadas");
            renderStats(); 
        };

        // --- SISTEMA DE DRAG & DROP EN LA CANCHA ---
        let activeDragElement = null;
        let dragInitialX = 0, dragInitialY = 0, dragCurrentX = 0, dragCurrentY = 0, dragXOffset = 0, dragYOffset = 0;

        window.addEventListener('DOMContentLoaded', () => {
            const pitch = document.getElementById('visual-pitch');
            
            const dragStart = (e) => {
                if (!isAdmin) return;
                const node = e.target.closest('.player-node');
                if (node) {
                    activeDragElement = node;
                    
                    const transform = activeDragElement.style.transform;
                    if (transform) {
                        const matchStr = transform.match(/translate3d\(([-\d.]+)px,\s*([-\d.]+)px/);
                        if (matchStr) {
                            dragXOffset = parseFloat(matchStr[1]);
                            dragYOffset = parseFloat(matchStr[2]);
                        } else { dragXOffset = 0; dragYOffset = 0; }
                    } else { dragXOffset = 0; dragYOffset = 0; }

                    dragCurrentX = dragXOffset;
                    dragCurrentY = dragYOffset;

                    if (e.type === "touchstart") {
                        dragInitialX = e.touches[0].clientX - dragXOffset;
                        dragInitialY = e.touches[0].clientY - dragYOffset;
                    } else {
                        dragInitialX = e.clientX - dragXOffset;
                        dragInitialY = e.clientY - dragYOffset;
                    }
                    activeDragElement.style.zIndex = '20';
                    activeDragElement.style.cursor = 'grabbing';
                }
            };

            const dragEnd = (e) => {
                if (!isAdmin) {
                    activeDragElement = null;
                    return;
                }
                if (activeDragElement) {
                    activeDragElement.style.zIndex = '10';
                    activeDragElement.style.cursor = 'grab';
                    
                    const id = activeDragElement.dataset.id;
                    const side = activeDragElement.dataset.side;
                    if(id && side) {
                        const match = lineupDraftMatch;
                        if (match) {
                            const lineup = side === 'home' ? match.lineupHome : match.lineupAway;
                            const playerEntry = lineup.find(p => p.id === id);
                            if(playerEntry) {
                                playerEntry.offsetX = dragCurrentX;
                                playerEntry.offsetY = dragCurrentY;
                            }
                        }
                    }
                    activeDragElement = null;
                }
            };

            const dragMove = (e) => {
                if (activeDragElement) {
                    e.preventDefault(); 
                    if (e.type === "touchmove") {
                        dragCurrentX = e.touches[0].clientX - dragInitialX;
                        dragCurrentY = e.touches[0].clientY - dragInitialY;
                    } else {
                        dragCurrentX = e.clientX - dragInitialX;
                        dragCurrentY = e.clientY - dragInitialY;
                    }
                    activeDragElement.style.transform = `translate3d(${dragCurrentX}px, ${dragCurrentY}px, 0)`;
                }
            };

            pitch.addEventListener('mousedown', dragStart, false);
            window.addEventListener('mouseup', dragEnd, false);
            window.addEventListener('mousemove', dragMove, {passive: false});
            pitch.addEventListener('touchstart', dragStart, {passive: false});
            window.addEventListener('touchend', dragEnd, false);
            window.addEventListener('touchmove', dragMove, {passive: false});
        });

        window.autoSaveResults = function() {
            if (isApplyingRemoteState) return;

            const inputs = document.querySelectorAll('.score-input');
            const roundMatchesUpdates = {};
            inputs.forEach(input => {
                const matchId = input.dataset.matchId; const type = input.dataset.type; const val = input.value === "" ? null : parseInt(input.value);
                if(!roundMatchesUpdates[matchId]) roundMatchesUpdates[matchId] = {};
                if(type === 'home') roundMatchesUpdates[matchId].homeGoals = val; if(type === 'away') roundMatchesUpdates[matchId].awayGoals = val;
            });
            appState.matches = appState.matches.map(m => {
                if(roundMatchesUpdates[m.id]) return { ...m, ...roundMatchesUpdates[m.id] };
                return m;
            });
            clearTimeout(autoSaveResultsTimer);
            autoSaveResultsTimer = setTimeout(async () => {
                autoSaveResultsTimer = null;
                const saved = await saveToSupabase();
                if (!saved) {
                    showToast('No se pudieron guardar los resultados. Revisa la conexión e inténtalo de nuevo.');
                    return;
                }
                renderStandings();
            }, 150);
        };

        window.autoSaveTeams = async function() {
            const updatedTeams = appState.teams.map(team => {
                const nameInput = document.getElementById(`name-${team.id}`); const logoInput = document.getElementById(`logo-${team.id}`);
                if (!nameInput || !logoInput) return team;
                return { ...team, name: nameInput.value.trim() || team.name, logo: logoInput.value.trim() || team.logo };
            });
            appState.teams = updatedTeams; await saveToSupabase(); renderStandings(); renderStats();
        };

        window.savePendingData = function() {
            if (isApplyingRemoteState || !isAdmin || !isAuthenticatedUser(currentUser?.id)) return;
            let needsSave = false;
            const teamInputs = document.querySelectorAll('input[id^="name-"]');
            if (teamInputs.length > 0) {
                appState.teams = appState.teams.map(team => {
                    const nameInput = document.getElementById(`name-${team.id}`); const logoInput = document.getElementById(`logo-${team.id}`);
                    if (nameInput && logoInput) {
                        const name = nameInput.value.trim() || team.name;
                        const logo = logoInput.value.trim() || team.logo;
                        if (name !== team.name || logo !== team.logo) needsSave = true;
                        return { ...team, name, logo };
                    }
                    return team;
                });
            }

            if (document.querySelector('.bracket-input') && appState.bracket) {
                const bracketWasDirty = isActiveBracketDirty();
                const bracketBeforeCapture = JSON.stringify(appState.bracket);
                window.autoSaveBracket({ persist: false, rerender: false });
                const bracketChanged = JSON.stringify(appState.bracket) !== bracketBeforeCapture;
                if (bracketWasDirty || bracketChanged) {
                    syncActiveBracketEdition();
                    commitActiveBracketSnapshot();
                    needsSave = true;
                } else {
                    markActiveBracketClean();
                }
            }

            if (needsSave) {
                if (!rootState || !supabase) return;

                saveToSupabase()
                    .then(saved => {
                        if (saved && isActiveBracketDirty()) markActiveBracketClean();
                    })
                    .catch(e => console.error("Auto-save al cerrar falló:", e));
            }
        };

        window.addEventListener('beforeunload', () => savePendingData());
        document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') savePendingData(); });

        // --- SISTEMA DE GRÁFICOS (CHART.JS) ---
        let evolutionChartInstance = null;
        let evolutionChartRenderFrame = null;

        function scheduleEvolutionChartRender() {
            if (evolutionChartRenderFrame !== null) {
                cancelAnimationFrame(evolutionChartRenderFrame);
            }
            evolutionChartRenderFrame = requestAnimationFrame(() => {
                evolutionChartRenderFrame = null;
                if (document.getElementById('tab-estadisticas')?.classList.contains('active')) {
                    renderChart();
                }
            });
        }

        function buildStandingsEvolution(maxRoundPlayed, competitionId = getStatsDomesticLeagueId()) {
            const activeTeams = getDomesticTeams(appState, competitionId);
            const competition = getDomesticCompetition(appState, competitionId);
            const competitionMatches = Array.isArray(competition?.matches) ? competition.matches : [];
            const table = {};
            const history = {};

            activeTeams.forEach(team => {
                table[team.id] = { ...team, pj: 0, g: 0, e: 0, p: 0, gf: 0, gc: 0, dg: 0, pts: 0 };
                history[team.id] = { label: team.name, logo: team.logo, data: [] };
            });

            const byRound = new Map();
            competitionMatches.forEach(match => {
                const round = Number(match.round) || 0;
                if (round < 1 || round > maxRoundPlayed) return;
                if (match.homeGoals === null || match.awayGoals === null || match.homeGoals === '' || match.awayGoals === '') return;
                if (!byRound.has(round)) byRound.set(round, []);
                byRound.get(round).push(match);
            });

            for (let round = 1; round <= maxRoundPlayed; round++) {
                (byRound.get(round) || []).forEach(match => {
                    const home = table[match.homeId];
                    const away = table[match.awayId];
                    if (!home || !away) return;

                    const hG = parseInt(match.homeGoals, 10);
                    const aG = parseInt(match.awayGoals, 10);
                    if (!Number.isFinite(hG) || !Number.isFinite(aG)) return;

                    home.pj++; away.pj++;
                    home.gf += hG; home.gc += aG;
                    away.gf += aG; away.gc += hG;

                    if (hG > aG) { home.g++; away.p++; home.pts += 3; }
                    else if (aG > hG) { away.g++; home.p++; away.pts += 3; }
                    else { home.e++; away.e++; home.pts++; away.pts++; }
                });

                const standings = Object.values(table)
                    .map(team => ({ ...team, dg: team.gf - team.gc }))
                    .sort((a, b) => b.pts - a.pts || b.dg - a.dg || b.gf - a.gf);

                standings.forEach((team, index) => {
                    if (history[team.id]) history[team.id].data.push(index + 1);
                });
            }

            return history;
        }

        function buildScorerEvolution(maxRoundPlayed, competitionId = getStatsDomesticLeagueId()) {
            const players = {};
            const competition = getDomesticCompetition(appState, competitionId);
            const competitionMatches = Array.isArray(competition?.matches) ? competition.matches : [];

            getDomesticTeams(appState, competitionId).forEach(team => {
                (team.players || []).forEach(player => {
                    players[player.id] = {
                        id: player.id,
                        name: player.name,
                        img: player.img || team.logo,
                        goals: 0
                    };
                });
            });

            const matchesByRound = new Map();
            competitionMatches.forEach(match => {
                const round = Number(match.round) || 0;
                if (round < 1 || round > maxRoundPlayed) return;
                if (!matchesByRound.has(round)) matchesByRound.set(round, []);
                matchesByRound.get(round).push(match);
            });

            for (let round = 1; round <= maxRoundPlayed; round++) {
                (matchesByRound.get(round) || []).forEach(match => {
                    [match.lineupHome, match.lineupAway].forEach(lineup => {
                        (lineup || []).forEach(entry => {
                            if (!entry?.id || !players[entry.id] || !entry.goals) return;
                            players[entry.id].goals += parseInt(entry.goals, 10) || 0;
                        });
                    });
                });
            }

            const topScorers = Object.values(players)
                .filter(player => player.goals > 0)
                .sort((a, b) => b.goals - a.goals)
                .slice(0, 10);

            const history = {};
            const runningGoals = {};
            topScorers.forEach(player => {
                history[player.id] = { label: player.name, logo: player.img, data: [] };
                runningGoals[player.id] = 0;
            });

            for (let round = 1; round <= maxRoundPlayed; round++) {
                (matchesByRound.get(round) || []).forEach(match => {
                    [match.lineupHome, match.lineupAway].forEach(lineup => {
                        (lineup || []).forEach(entry => {
                            if (!entry?.id || runningGoals[entry.id] === undefined || !entry.goals) return;
                            runningGoals[entry.id] += parseInt(entry.goals, 10) || 0;
                        });
                    });
                });

                topScorers.forEach(player => {
                    history[player.id].data.push(runningGoals[player.id] || 0);
                });
            }

            return history;
        }

        window.renderChart = function() {
            const canvas = document.getElementById('evolutionChart');
            if(!canvas) return;
            const ctx = canvas.getContext('2d');
            const chartType = document.getElementById('chart-type-select').value;
            
            // El gráfico usa siempre una superficie oscura propia para que
            // las líneas tengan el mismo contraste en modo claro y oscuro.
            const gridColor = 'rgba(100, 116, 139, 0.38)';
            const gridColorSoft = 'rgba(100, 116, 139, 0.24)';
            const textColor = '#94a3b8';
            const legendColor = '#cbd5e1';
            const axisBorderColor = '#64748b';
            
            const statsCompetitionId = getStatsDomesticLeagueId();
            const statsCompetition = getDomesticCompetition(appState, statsCompetitionId);
            const statsMatches = Array.isArray(statsCompetition?.matches) ? statsCompetition.matches : [];
            const statsTeams = getDomesticTeams(appState, statsCompetitionId);

            const playedMatches = statsMatches.filter(m => m.homeGoals !== null && m.homeGoals !== "");
            const maxRoundPlayed = playedMatches.length > 0 ? Math.max(...playedMatches.map(m => m.round)) : 1;
            const labels = Array.from({length: maxRoundPlayed}, (_, i) => `${i + 1}.0`);
            
            let datasets = [];
            let yAxisConfig = {};
            const colors = [
                '#22c55e', // verde
                '#ff4d5e', // rojo más luminoso
                '#3b82f6', // azul
                '#a855f7', // violeta
                '#06b6d4', // cyan
                '#fbbf24', // amarillo
                '#f97316', // naranja
                '#ec4899', // rosa
                '#94a3b8', // gris claro (más visible)
                '#84cc16'  // lima
            ];

            if (chartType === 'posiciones') {
                const teamHistory = buildStandingsEvolution(maxRoundPlayed, statsCompetitionId);

                datasets = Object.values(teamHistory).map((th, i) => ({
                    label: th.label,
                    data: th.data,
                    borderColor: colors[i % colors.length],
                    borderWidth: 2.6,
                    borderJoinStyle: 'round',
                    borderCapStyle: 'round',
                    tension: 0,
                    pointRadius: 0,
                    pointHitRadius: 12,
                    imagenFinal: th.logo // Variable personalizada para el plugin
                }));

                yAxisConfig = {
                    reverse: true,
                    min: 1,
                    max: Math.max(1, statsTeams.length),
                    ticks: {
                        stepSize: 1,
                        color: textColor,
                        padding: 8,
                        font: { size: 11, weight: '600' }
                    },
                    grid: {
                        color: gridColorSoft,
                        lineWidth: 1,
                        drawTicks: true
                    },
                    border: { color: axisBorderColor },
                    title: {
                        display: true,
                        text: 'Posición',
                        color: '#fbbf24',
                        font: { weight: 'bold' }
                    }
                };
            } else if (chartType === 'goleadores') {
                const playerHistory = buildScorerEvolution(maxRoundPlayed, statsCompetitionId);

                datasets = Object.values(playerHistory).map((ph, i) => ({
                    label: ph.label,
                    data: ph.data,
                    borderColor: colors[i % colors.length],
                    borderWidth: 2.6,
                    borderJoinStyle: 'round',
                    borderCapStyle: 'round',
                    tension: 0,
                    pointRadius: 3.5,
                    pointHoverRadius: 5,
                    imagenFinal: ph.logo // Variable personalizada para el plugin
                }));

                yAxisConfig = {
                    reverse: false,
                    beginAtZero: true,
                    ticks: {
                        stepSize: 1,
                        color: textColor,
                        padding: 8,
                        font: { size: 11, weight: '600' }
                    },
                    grid: {
                        color: gridColorSoft,
                        lineWidth: 1
                    },
                    border: { color: axisBorderColor },
                    title: {
                        display: true,
                        text: 'Goles Acumulados',
                        color: '#fbbf24',
                        font: { weight: 'bold' }
                    }
                };
            }

            // PLUGIN PARA DIBUJAR IMÁGENES AL FINAL
            const endLogosPlugin = {
                id: 'endLogosPlugin',
                afterDatasetsDraw(chart, args, options) {
                    const ctx = chart.ctx;
                    chart.data.datasets.forEach((dataset, i) => {
                        const meta = chart.getDatasetMeta(i);
                        if (!meta.hidden && dataset.data.length > 0 && dataset.imagenFinal) {
                            // Coordenadas del último punto de la línea
                            const lastIndex = dataset.data.length - 1;
                            const point = meta.data[lastIndex];
                            if (!point) return;
                            
                            const x = point.x;
                            const y = point.y;
                            
                            // Cargar la imagen y meterla en caché
                            let img = dataset._cachedImg;
                            if (!img) {
                                img = new Image();
                                img.src = dataset.imagenFinal;
                                dataset._cachedImg = img;
                                img.onload = () => chart.draw(); // Redibujar al terminar de cargar
                            }
                            
                            // Si ya está lista, dibujamos el circulito
                            if (img.complete && img.naturalWidth > 0) {
                                const size = 26; // Tamaño de la imagen
                                
                                ctx.save();
                                ctx.beginPath();
                                ctx.arc(x, y, size/2, 0, 2 * Math.PI);
                                ctx.closePath();
                                ctx.clip();
                                
                                // Pintar imagen fondo blanco por si tiene transparencia
                                ctx.fillStyle = 'white';
                                ctx.fill();
                                ctx.drawImage(img, x - size/2, y - size/2, size, size);
                                ctx.restore();
                                
                                // Borde usando el color del equipo
                                ctx.save();
                                ctx.beginPath();
                                ctx.arc(x, y, size/2, 0, 2 * Math.PI);
                                ctx.lineWidth = 3;
                                ctx.strokeStyle = dataset.borderColor;
                                ctx.stroke();
                                ctx.restore();
                            }
                        }
                    });
                }
            };

            if (evolutionChartInstance) evolutionChartInstance.destroy();

            evolutionChartInstance = new Chart(ctx, {
                type: 'line',
                data: { labels, datasets },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    layout: {
                        padding: {
                            right: 35 // IMPORTANTE: Espacio derecho para que no se corte el escudo
                        }
                    },
                    plugins: {
                        legend: {
                            position: 'bottom',
                            labels: {
                                color: legendColor,
                                usePointStyle: true,
                                pointStyle: 'circle',
                                boxWidth: 7,
                                boxHeight: 7,
                                padding: 10,
                                font: { size: 10, weight: '600' }
                            }
                        },
                        tooltip: {
                            backgroundColor: 'rgba(15, 23, 42, .96)',
                            titleColor: '#f8fafc',
                            bodyColor: '#e2e8f0',
                            borderColor: '#475569',
                            borderWidth: 1
                        }
                    },
                    scales: {
                        y: yAxisConfig,
                        x: {
                            position: 'top',
                            ticks: {
                                color: textColor,
                                padding: 6,
                                font: { size: 11, weight: '600' }
                            },
                            grid: {
                                color: gridColor,
                                lineWidth: 1
                            },
                            border: { color: axisBorderColor }
                        }
                    },
                    interaction: { mode: 'index', intersect: false }
                },
                plugins: [endLogosPlugin] // Inyectamos el plugin a Chart.js
            });
        };

        function calculateStandingsUpToRound(maxRound) {
            const table = {};
            getActiveDomesticTeams().forEach(t => table[t.id] = { ...t, pj: 0, g: 0, e: 0, p: 0, gf: 0, gc: 0, dg: 0, pts: 0 });

            appState.matches.filter(m => m.round <= maxRound && m.homeGoals !== null && m.homeGoals !== "").forEach(m => {
                const hG = parseInt(m.homeGoals); const aG = parseInt(m.awayGoals);
                const home = table[m.homeId]; const away = table[m.awayId];
                if(!home || !away) return;
                home.pj++; away.pj++; home.gf += hG; home.gc += aG; away.gf += aG; away.gc += hG;
                if (hG > aG) { home.g++; away.p++; home.pts += 3; } 
                else if (hG < aG) { away.g++; home.p++; away.pts += 3; } 
                else { home.e++; away.e++; home.pts += 1; away.pts += 1; }
            });

            let standings = Object.values(table).map(t => { t.dg = t.gf - t.gc; return t; });
            standings.sort((a, b) => {
                if (b.pts !== a.pts) return b.pts - a.pts;
                if (b.dg !== a.dg) return b.dg - a.dg;
                return b.gf - a.gf;
            });
            return standings;
        }

        function calculatePlayerStatsUpToRound(maxRound) {
            const stats = {};
            getActiveDomesticTeams().forEach(team => {
                // Solo jugadores pertenecientes a la división activa.
                if(team.players) team.players.forEach(p => stats[p.id] = { id: p.id, name: p.name, img: p.img || team.logo, goals: 0 });
            });

            appState.matches.filter(m => m.round <= maxRound).forEach(m => { 
                [m.lineupHome, m.lineupAway].forEach(lineup => {
                    if(lineup) {
                        lineup.forEach(entry => {
                            if(entry.id && stats[entry.id] && entry.goals) stats[entry.id].goals += parseInt(entry.goals);
                        });
                    }
                });
            });
            return Object.values(stats).filter(p => p.goals > 0).sort((a, b) => b.goals - a.goals);
        }


        // --- FONDOS PERSONALIZADOS POR SECCIÓN ---
        const SECTION_BACKGROUND_STORAGE_KEY = 'fifa26SectionBackgrounds';
        const SECTION_BACKGROUND_LABELS = {
            posiciones: 'Posiciones',
            resultados: 'Resultados',
            eliminatoria: 'Eliminatoria',
            estadisticas: 'Estadísticas',
            premios: 'Jugadores',
            face2face: 'Face to Face',
            club: 'Página de Equipo',
            equipos: 'Equipos',
            traspasos: 'Traspasos'
        };
        let sectionBackgroundTarget = null;

        function getStoredSectionBackgrounds() {
            try {
                const raw = localStorage.getItem(SECTION_BACKGROUND_STORAGE_KEY);
                return raw ? JSON.parse(raw) : {};
            } catch (error) {
                console.warn('No se pudieron leer los fondos personalizados:', error);
                return {};
            }
        }

        function persistSectionBackgrounds(backgrounds) {
            try {
                localStorage.setItem(SECTION_BACKGROUND_STORAGE_KEY, JSON.stringify(backgrounds));
                return true;
            } catch (error) {
                console.error('No se pudo guardar el fondo:', error);
                showToast('No se pudo guardar la imagen. Prueba con una foto más ligera.');
                return false;
            }
        }

        function applySectionBackground(section, source) {
            const tab = document.getElementById(`tab-${section}`);
            if (!tab) return;
            if (source) {
                const safeSource = String(source).replace(/"/g, '%22');
                tab.style.backgroundImage = `url("${safeSource}")`;
                tab.classList.add('has-section-background');
            } else {
                tab.style.backgroundImage = '';
                tab.classList.remove('has-section-background');
            }
        }

        function getActiveEliminationEdition() {
            if (!appState || !Array.isArray(appState.bracketEditions)) return null;
            return appState.bracketEditions.find(e => e.id === appState.activeBracketId) || null;
        }

        function getBackgroundSourceForSection(section) {
            if (section === 'eliminatoria') {
                return getActiveEliminationEdition()?.background || '';
            }
            const backgrounds = getStoredSectionBackgrounds();
            return backgrounds[section] || '';
        }

        function applyCurrentEliminationBackground() {
            applySectionBackground('eliminatoria', getBackgroundSourceForSection('eliminatoria'));
        }

        function applyStoredSectionBackgrounds() {
            const backgrounds = getStoredSectionBackgrounds();
            Object.keys(SECTION_BACKGROUND_LABELS).forEach(section => {
                if (section === 'eliminatoria') {
                    applyCurrentEliminationBackground();
                } else {
                    applySectionBackground(section, backgrounds[section] || '');
                }
            });
        }

        function updateBackgroundPreview() {
            const preview = document.getElementById('section-background-preview');
            const urlInput = document.getElementById('section-background-url');
            if (!preview || !sectionBackgroundTarget) return;
            const source = getBackgroundSourceForSection(sectionBackgroundTarget);

            if (source) {
                preview.style.backgroundImage = `url("${String(source).replace(/"/g, '%22')}")`;
                preview.textContent = '';
            } else {
                preview.style.backgroundImage = '';
                preview.textContent = 'Sin fondo personalizado';
            }

            if (urlInput) {
                urlInput.value = source && !source.startsWith('data:') ? source : '';
            }
        }

        window.openBackgroundManager = function(section) {
            if (!SECTION_BACKGROUND_LABELS[section]) return;
            sectionBackgroundTarget = section;
            const title = document.getElementById('section-background-title');
            if (title) {
                if (section === 'eliminatoria') {
                    const edition = getActiveEliminationEdition();
                    title.textContent = `Fondo de ${edition?.name || 'Eliminatoria'}`;
                } else {
                    title.textContent = `Fondo de ${SECTION_BACKGROUND_LABELS[section]}`;
                }
            }
            updateBackgroundPreview();
            document.getElementById('section-background-modal')?.classList.add('active');
        };

        window.selectBackgroundFile = function() {
            document.getElementById('section-background-file')?.click();
        };

        function compressBackgroundImage(file) {
            return new Promise((resolve, reject) => {
                const reader = new FileReader();
                reader.onerror = () => reject(new Error('No se pudo leer la imagen.'));
                reader.onload = () => {
                    const img = new Image();
                    img.onerror = () => reject(new Error('La imagen seleccionada no es válida.'));
                    img.onload = () => {
                        const maxWidth = 1400;
                        const maxHeight = 1000;
                        const scale = Math.min(1, maxWidth / img.width, maxHeight / img.height);
                        const width = Math.max(1, Math.round(img.width * scale));
                        const height = Math.max(1, Math.round(img.height * scale));
                        const canvas = document.createElement('canvas');
                        canvas.width = width;
                        canvas.height = height;
                        const ctx = canvas.getContext('2d');
                        ctx.drawImage(img, 0, 0, width, height);
                        resolve(canvas.toDataURL('image/jpeg', 0.72));
                    };
                    img.src = reader.result;
                };
                reader.readAsDataURL(file);
            });
        }

        async function saveBackgroundSource(source) {
            if (!sectionBackgroundTarget) return;

            if (sectionBackgroundTarget === 'eliminatoria') {
                const edition = getActiveEliminationEdition();
                if (!edition) {
                    showToast('No hay una eliminatoria activa');
                    return;
                }
                edition.background = source;
                await saveToSupabase();
                applyCurrentEliminationBackground();
                updateBackgroundPreview();
                showToast(`Fondo de ${edition.name} actualizado`);
                return;
            }

            const backgrounds = getStoredSectionBackgrounds();
            const previous = backgrounds[sectionBackgroundTarget];

            backgrounds[sectionBackgroundTarget] = source;
            if (!persistSectionBackgrounds(backgrounds)) {
                if (previous) backgrounds[sectionBackgroundTarget] = previous;
                else delete backgrounds[sectionBackgroundTarget];
                return;
            }

            applySectionBackground(sectionBackgroundTarget, source);
            updateBackgroundPreview();
            showToast(`Fondo de ${SECTION_BACKGROUND_LABELS[sectionBackgroundTarget]} actualizado`);
        }

        window.applyBackgroundUrl = function() {
            if (!sectionBackgroundTarget) return;
            const input = document.getElementById('section-background-url');
            const value = input?.value.trim() || '';
            if (!value) {
                showToast('Pega primero una URL de imagen');
                return;
            }
            if (!/^https?:\/\//i.test(value) && !/^data:image\//i.test(value)) {
                showToast('La URL debe comenzar con http:// o https://');
                return;
            }
            saveBackgroundSource(value);
        };

        window.removeSectionBackground = async function() {
            if (!sectionBackgroundTarget) return;

            if (sectionBackgroundTarget === 'eliminatoria') {
                const edition = getActiveEliminationEdition();
                if (!edition) return;
                edition.background = '';
                await saveToSupabase();
                applyCurrentEliminationBackground();
                updateBackgroundPreview();
                showToast(`Fondo de ${edition.name} eliminado`);
                return;
            }

            const backgrounds = getStoredSectionBackgrounds();
            delete backgrounds[sectionBackgroundTarget];
            persistSectionBackgrounds(backgrounds);
            applySectionBackground(sectionBackgroundTarget, '');
            updateBackgroundPreview();
            showToast(`Fondo de ${SECTION_BACKGROUND_LABELS[sectionBackgroundTarget]} eliminado`);
        };

        document.getElementById('section-background-file')?.addEventListener('change', async function(event) {
            const file = event.target.files?.[0];
            event.target.value = '';
            if (!file || !sectionBackgroundTarget) return;
            if (!file.type.startsWith('image/')) {
                showToast('Selecciona un archivo de imagen');
                return;
            }
            try {
                const compressed = await compressBackgroundImage(file);
                await saveBackgroundSource(compressed);
            } catch (error) {
                console.error(error);
                showToast(error.message || 'No se pudo procesar la imagen');
            }
        });

        // --- LOGO PERSONALIZABLE DEL TORNEO ---
        const TOURNAMENT_LOGO_KEY = 'tournamentLogoFIFA26';

        function applyTournamentLogo(source = '') {
            const img = document.getElementById('tournament-logo-img');
            const fallback = document.getElementById('tournament-logo-fallback');
            if (!img || !fallback) return;

            const value = String(source || '').trim();
            if (!value) {
                img.classList.add('hidden');
                img.removeAttribute('src');
                fallback.classList.remove('hidden');
                return;
            }

            img.onload = () => {
                fallback.classList.add('hidden');
                img.classList.remove('hidden');
            };
            img.onerror = () => {
                img.classList.add('hidden');
                fallback.classList.remove('hidden');
            };
            img.src = value;
        }

        window.changeTournamentLogo = function() {
            const current = localStorage.getItem(TOURNAMENT_LOGO_KEY) || '';
            const value = prompt(
                'Pega la URL de la imagen que quieres usar como logo del torneo.\n\nDeja el campo vacío para volver a mostrar la copa.',
                current
            );
            if (value === null) return;

            const clean = value.trim();
            if (!clean) {
                localStorage.removeItem(TOURNAMENT_LOGO_KEY);
                applyTournamentLogo('');
                showToast('Logo del torneo restablecido');
                return;
            }

            if (!/^https?:\/\//i.test(clean) && !/^data:image\//i.test(clean)) {
                showToast('La URL del logo debe comenzar con http:// o https://');
                return;
            }

            const tester = new Image();
            tester.onload = () => {
                localStorage.setItem(TOURNAMENT_LOGO_KEY, clean);
                applyTournamentLogo(clean);
                showToast('Logo del torneo actualizado');
            };
            tester.onerror = () => {
                showToast('No se pudo cargar la imagen desde esa URL');
            };
            tester.src = clean;
        };

        // --- SISTEMA DE MODO OSCURO ---
        window.toggleDarkMode = function() {
            document.documentElement.classList.toggle('dark');
            const isDark = document.documentElement.classList.contains('dark');
            localStorage.setItem('themeFIFA26', isDark ? 'dark' : 'light');
            
            const btnIcon = document.querySelector('#dark-mode-btn i');
            if (isDark) {
                btnIcon.className = 'fa-solid fa-sun';
            } else {
                btnIcon.className = 'fa-solid fa-moon';
            }
            
            // Re-renderizar el gráfico si estamos en la pestaña de estadísticas
            if(document.getElementById('tab-estadisticas').classList.contains('active')) {
                renderChart();
            }
        };

        // Verificar el estado guardado al cargar
        window.addEventListener('DOMContentLoaded', () => {
            applyStoredSectionBackgrounds();
            applyTournamentLogo(localStorage.getItem(TOURNAMENT_LOGO_KEY) || '');
            const savedTheme = localStorage.getItem('themeFIFA26');
            if (savedTheme === 'dark') {
                document.documentElement.classList.add('dark');
                const btnIcon = document.querySelector('#dark-mode-btn i');
                if(btnIcon) btnIcon.className = 'fa-solid fa-sun';
            } else if (savedTheme === 'light') {
                document.documentElement.classList.remove('dark');
                const btnIcon = document.querySelector('#dark-mode-btn i');
                if(btnIcon) btnIcon.className = 'fa-solid fa-moon';
            } else {
                localStorage.setItem('themeFIFA26', 'dark');
                document.documentElement.classList.add('dark');
                const btnIcon = document.querySelector('#dark-mode-btn i');
                if(btnIcon) btnIcon.className = 'fa-solid fa-sun';
            }
        });


        function getRawStateStats(data) {
            const ls = Array.isArray(data?.leagues) ? data.leagues : [];
            const teams = ls.flatMap(l => Array.isArray(l?.teams) ? l.teams : []);
            const matches = ls.flatMap(l => Array.isArray(l?.matches) ? l.matches : []);
            const players = teams.flatMap(t => Array.isArray(t?.players) ? t.players : []);
            const genericTeams = teams.filter((t, i) => /^Equipo\s+\d+$/i.test(String(t?.name || '').trim())).length;
            const scoredMatches = matches.filter(m => m?.homeGoals !== null && m?.homeGoals !== undefined || m?.awayGoals !== null && m?.awayGoals !== undefined).length;
            const transfers = ls.reduce((n, l) => n + (Array.isArray(l?.transfers) ? l.transfers.length : 0), 0);
            const awards = data?.playerAwards && typeof data.playerAwards === 'object' ? Object.keys(data.playerAwards).length : 0;
            const trophies = data?.teamTrophies && typeof data.teamTrophies === 'object'
                ? Object.values(data.teamTrophies).reduce((n, arr) => n + (Array.isArray(arr) ? arr.length : 0), 0)
                : 0;
            return { leagues: ls.length, teams: teams.length, players: players.length, matches: matches.length, genericTeams, scoredMatches, transfers, awards, trophies };
        }

        function looksLikeAccidentalEmptyState(data) {
            const s = getRawStateStats(data);
            // Firma del estado vacío que apareció durante la migración fallida:
            // 1 liga, 9 "Equipo N", 72 partidos sin marcador, sin jugadores ni contenido.
            return s.leagues === 1
                && s.teams === 9
                && s.genericTeams === 9
                && s.matches === 72
                && s.players === 0
                && s.scoredMatches === 0
                && s.transfers === 0
                && s.awards === 0
                && s.trophies === 0;
        }

        function safeSetLocalStorage(key, value) {
            try {
                localStorage.setItem(key, value);
                return true;
            } catch (error) {
                console.warn('No se pudo guardar copia local de seguridad:', error);
                return false;
            }
        }

        function downloadJsonSnapshot(data, filename) {
            const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json;charset=utf-8' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = filename;
            document.body.appendChild(a);
            a.click();
            a.remove();
            setTimeout(() => URL.revokeObjectURL(url), 1500);
        }

        function applyRemoteState(callback) {
            const previousState = isApplyingRemoteState;
            isApplyingRemoteState = true;
            try {
                return callback();
            } finally {
                isApplyingRemoteState = previousState;
            }
        }

        function useRecoveredDataInViewer(message = '') {
            applyRemoteState(() => {
                rootState = normalizeRootState(deepClone(RECOVERED_DATA));
                selectLatestLeagueAsDefault(rootState);
                activateLeague(rootState.activeLeagueId);
                // Para restaurar la UI del espectador, esta es la copia segura mientras Supabase siga vacío.
                lastCloudSnapshot = deepClone(RECOVERED_DATA);
                lastCloudMergeBaseline = null;
                cloudDataNeedsRestore = true;
                safeSetLocalStorage(CLOUD_CACHE_KEY, JSON.stringify(getPersistableState()));
                loadingScreen.style.display = 'none';
                renderAll();
                applyAdminMode();
                if (message) showToast(message);
            });
        }

        async function backupCloudBeforeDestructiveWrite(label = 'supabase-antes-de-cambio') {
            if (!supabase) return null;
            try {
                const current = await readLeagueData(supabase);
                if (!current) return null;
                const stamp = new Date().toISOString().replace(/[:.]/g, '-');
                safeSetLocalStorage(PRE_RESTORE_BACKUP_KEY, JSON.stringify(current));
                downloadJsonSnapshot(current, `${label}-${stamp}.json`);
                return current;
            } catch (error) {
                console.warn('No se pudo crear la copia previa de Supabase:', error);
                return null;
            }
        }

        window.restoreRecoveredLeagueToSupabase = async function() {
            if (!adminActionAllowed()) {
                showToast('Solo el administrador puede restaurar la liga.');
                return;
            }

            const stats = getRawStateStats(RECOVERED_DATA);
            const ok = confirm(
                `Se restaurará la liga recuperada en Supabase.\n\n` +
                `${stats.teams} equipos · ${stats.players} jugadores · ${stats.scoredMatches} partidos con marcador.\n\n` +
                `Antes de sobrescribir, se descargará una copia del estado actual de Supabase si existe.\n\n¿Continuar?`
            );
            if (!ok) return;

            try {
                const current = await readLeagueData(supabase);
                if (current && !looksLikeAccidentalEmptyState(current)) {
                    const second = confirm(
                        'Supabase ya contiene datos que NO parecen ser el estado vacío accidental.\n\n' +
                        '¿Seguro que quieres reemplazarlos por la copia recuperada?'
                    );
                    if (!second) return;
                }

                await backupCloudBeforeDestructiveWrite('supabase-antes-de-restaurar');
                const recovered = deepClone(RECOVERED_DATA);
                const restoredState = await saveLeagueData(supabase, recovered);
                lastCloudSnapshot = deepClone(restoredState);
                lastCloudSnapshotSignature = getCloudStateSignature(restoredState);
                cloudDataNeedsRestore = false;
                rememberLocalWriteSignature(lastCloudSnapshotSignature);
                rootState = normalizeRootState(recovered);
                selectLatestLeagueAsDefault(rootState);
                activateLeague(rootState.activeLeagueId);
                lastCloudMergeBaseline = getPersistableState();
                safeSetLocalStorage(CLOUD_CACHE_KEY, JSON.stringify(getPersistableState()));
                renderAll();
                applyAdminUiRestrictions();
                showToast('Liga recuperada guardada correctamente en Supabase.');
            } catch (error) {
                console.error('Recovery restore error:', error);
                alert('No se pudo restaurar la liga en Supabase. No se modificó tu copia recuperada dentro de este HTML.');
            }
        };

        const ADMIN_MUTATION_FUNCTIONS = [
            'changeTournamentLogo', 'openBackgroundManager', 'createNewLeague', 'toggleEditFixture',
            'generateRandomFixtures', 'saveResults', 'createNewElimination', 'generateBracketFromStandings',
            'saveBracket', 'openAwardEditor', 'addTeam', 'saveTeams', 'saveTransfer', 'clearTransferForm',
            'clearAwardTrophy', 'addAwardEntryRow', 'saveAward', 'selectBackgroundFile',
            'removeSectionBackground', 'applyBackgroundUrl', 'addNewPlayer', 'cancelTeamTrophyEdit',
            'saveTeamTrophy', 'saveAndCloseLineup', 'deleteLeague', 'deleteElimination', 'saveFixture',
            'autoSaveResults', 'saveMatchdayMvp', 'saveMatchMvp', 'autoSaveTeams', 'autoSaveBracket',
            'changeBracketSize', 'editTeamTrophy', 'deleteTeamTrophy', 'editTransfer', 'deleteTransfer',
            'handleTeamTrophyFile', 'clearTeamTrophyImage', 'previewTeamTrophy', 'addTeamTrophyEntryRow',
            'handleTeamTrophyEntryImageFile', 'updateTeamTrophyEntryImageUrl', 'clearTeamTrophyEntryImage',
            'saveAwardsMarketValue', 'deleteAward', 'handleAwardEntryImageFile', 'updateAwardEntryImageUrl',
            'saveEditedPlayer', 'startEditPlayer', 'removePlayer', 'handleTransferPhotoFile',
            'applyManualFinanceAdjustment', 'saveFinancePrizeSettings',
            'restoreRecoveredLeagueToSupabase', 'migrateLocalDataToSupabase',
            'onTransferPlayerChange', 'onTransferImageUrlInput', 'handleAwardTrophyFile',
            'previewAwardTrophy', 'changeTrophy', 'savePendingData', 'importLeagueBackup',
            'renameCurrentLeague', 'renameCurrentElimination',
            'openDomesticLeagueManager', 'saveDomesticLeagueSetup',
            'updateQualificationSlots', 'openClubMusicManager', 'saveClubMusicConfig',
            'removeClubMusicConfig', 'handleClubMusicFileSelect',
            'saveDisciplineCard', 'editDisciplineCard', 'deleteDisciplineCard',
            'cancelDisciplineCardEdit',
            'refreshRostersFromPreviousSeason'
        ];

        function adminActionAllowed() {
            return isAdmin && isAuthenticatedUser(currentUser?.id);
        }

        function applyAdminMode() {
            document.body.classList.toggle('admin-mode', isAdmin);
            const btn = document.getElementById('admin-auth-btn');
            const label = document.getElementById('admin-auth-label');
            const signOutButton = document.getElementById('admin-signout-btn');
            if (btn) {
                btn.classList.toggle('bg-slate-800', !isAdmin);
                btn.classList.toggle('hover:bg-slate-900', !isAdmin);
                btn.classList.toggle('bg-amber-500', isAdmin);
                btn.classList.toggle('hover:bg-amber-600', isAdmin);
                btn.title = isAdmin ? 'Cerrar sesión de administrador' : 'Acceso de administrador';
                const icon = btn.querySelector('i');
                if (icon) icon.className = isAdmin ? 'fa-solid fa-unlock-keyhole' : 'fa-solid fa-lock';
            }
            if (label) label.textContent = isAdmin ? 'Admin activo' : 'Administrador';
            if (signOutButton) signOutButton.hidden = !isAdmin;
            applyAdminUiRestrictions();
        }

        function handlerIsAdminOnly(code) {
            if (!code) return false;
            return ADMIN_MUTATION_FUNCTIONS.some(name => code.includes(name + '('));
        }

        function applyAdminUiRestrictions() {
            // Si un administrador cierra sesión mientras está en "Equipos",
            // volvemos a una sección pública antes de ocultarla.
            if (!isAdmin) {
                const equiposTab = document.getElementById('tab-equipos');
                const finanzasTab = document.getElementById('tab-finanzas');
                if ((equiposTab && equiposTab.classList.contains('active')) ||
                    (finanzasTab && finanzasTab.classList.contains('active'))) {
                    switchTab('posiciones');
                }
            }

            // Bloques completos que deben existir visualmente solo para el administrador.
            document.querySelectorAll('[data-admin-only]').forEach(el => {
                if (!el.hasAttribute('data-admin-original-display')) {
                    el.setAttribute('data-admin-original-display', el.style.display || '');
                }
                if (!isAdmin) {
                    el.style.display = 'none';
                } else {
                    el.style.display = el.getAttribute('data-admin-original-display') || '';
                }
            });

            document.querySelectorAll('[onclick], [onchange], [oninput]').forEach(el => {
                if (el.hasAttribute('data-admin-only')) return;
                const code = [el.getAttribute('onclick'), el.getAttribute('onchange'), el.getAttribute('oninput')].filter(Boolean).join(' ');
                if (!handlerIsAdminOnly(code)) return;

                const isField = ['INPUT', 'SELECT', 'TEXTAREA'].includes(el.tagName);
                if (!isAdmin) {
                    if (isField) {
                        if (!el.hasAttribute('data-admin-prev-disabled')) el.setAttribute('data-admin-prev-disabled', el.disabled ? '1' : '0');
                        el.disabled = true;
                        el.classList.add('viewer-locked');
                    } else {
                        if (!el.hasAttribute('data-admin-prev-display')) el.setAttribute('data-admin-prev-display', el.style.display || '');
                        el.style.display = 'none';
                    }
                } else {
                    if (isField) {
                        const wasDisabled = el.getAttribute('data-admin-prev-disabled') === '1';
                        el.disabled = wasDisabled;
                        el.classList.remove('viewer-locked');
                    } else if (el.hasAttribute('data-admin-prev-display')) {
                        el.style.display = el.getAttribute('data-admin-prev-display') || '';
                    }
                }
            });

            // El selector de eliminatoria sigue siendo público, pero TODO campo
            // dentro del cuadro (equipos, marcadores y MVP) es estrictamente read-only
            // para espectadores.
            document.querySelectorAll('#bracket-container input, #bracket-container select').forEach(field => {
                field.disabled = !isAdmin;
                field.classList.toggle('viewer-locked', !isAdmin);
                if (!isAdmin) field.setAttribute('tabindex', '-1');
                else field.removeAttribute('tabindex');
            });
        }

        function installAdminGuards() {
            if (adminGuardsInstalled) return;
            ADMIN_MUTATION_FUNCTIONS.forEach(name => {
                const original = window[name];
                if (typeof original !== 'function' || original.__adminGuarded) return;
                const guarded = function(...args) {
                    if (!adminActionAllowed()) {
                        showToast('Modo espectador: esta acción está reservada al administrador.');
                        if (lastCloudSnapshot) {
                            rootState = normalizeRootState(deepClone(lastCloudSnapshot));
                            activateLeague(rootState.activeLeagueId);
                            setTimeout(() => { renderAll(); applyAdminUiRestrictions(); }, 0);
                        }
                        return;
                    }
                    return original.apply(this, args);
                };
                guarded.__adminGuarded = true;
                window[name] = guarded;
            });
            adminGuardsInstalled = true;

            let adminUiRestrictionFrame = null;
            const observer = new MutationObserver(() => {
                if (adminUiRestrictionFrame !== null) return;
                adminUiRestrictionFrame = requestAnimationFrame(() => {
                    adminUiRestrictionFrame = null;
                    applyAdminUiRestrictions();
                });
            });
            observer.observe(document.body, { childList: true, subtree: true });
        }

        window.toggleAdminAuth = async function() {
            if (isAdmin) {
                await window.signOutAdmin();
                return;
            }
            const modal = document.getElementById('admin-login-modal');
            const error = document.getElementById('admin-login-error');
            if (error) { error.textContent = ''; error.classList.add('hidden'); }
            if (modal) {
                modal.classList.remove('hidden');
                modal.classList.add('flex');
                setTimeout(() => document.getElementById('admin-email')?.focus(), 50);
            }
        };

        window.signOutAdmin = async function() {
            try {
                await signOut(auth);
                currentUser = null;
                isAdmin = false;
                applyAdminMode();
                showToast('Sesión de administrador cerrada.');
            } catch (error) {
                console.error('Admin sign-out error:', error);
                showToast('No se pudo cerrar la sesión. Inténtalo de nuevo.');
            }
        };

        window.closeAdminLogin = function() {
            const modal = document.getElementById('admin-login-modal');
            if (modal) {
                modal.classList.add('hidden');
                modal.classList.remove('flex');
            }
            const password = document.getElementById('admin-password');
            if (password) password.value = '';
        };

        window.adminLogin = async function() {
            const email = document.getElementById('admin-email')?.value.trim();
            const password = document.getElementById('admin-password')?.value || '';
            const errorBox = document.getElementById('admin-login-error');

            if (!email || !password) {
                if (errorBox) {
                    errorBox.textContent = 'Escribe tu correo y contraseña.';
                    errorBox.classList.remove('hidden');
                }
                return;
            }

            try {
                if (errorBox) errorBox.classList.add('hidden');
                const credential = await signInWithPassword(auth, email, password);
                currentUser = credential.user;
                isAdmin = isAuthenticatedUser(currentUser?.id);
                applyAdminMode();
                closeAdminLogin();
                showToast('Modo administrador activado.');
            } catch (error) {
                console.error('Admin login error:', error);
                if (errorBox) {
                    errorBox.textContent = 'No se pudo iniciar sesión. Revisa el correo y la contraseña.';
                    errorBox.classList.remove('hidden');
                }
            }
        };

        window.exportLeagueBackup = function() {
            const data = getPersistableState();
            if (!data) return;
            const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json;charset=utf-8' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `liga-pya-backup-${new Date().toISOString().slice(0, 10)}.json`;
            document.body.appendChild(a);
            a.click();
            a.remove();
            setTimeout(() => URL.revokeObjectURL(url), 1000);
        };

        window.importLeagueBackup = async function(event) {
            if (!adminActionAllowed()) {
                showToast('Solo el administrador puede importar datos.');
                if (event?.target) event.target.value = '';
                return;
            }
            const file = event?.target?.files?.[0];
            if (!file) return;
            try {
                const parsed = JSON.parse(await file.text());
                const normalized = normalizeRootState(parsed);
                const stats = getRawStateStats(parsed);
                if (!Array.isArray(parsed?.leagues) || stats.teams === 0) {
                    throw new Error('El JSON no contiene una liga reconocible.');
                }
                const ok = confirm(
                    `Vas a importar "${file.name}".\n\n` +
                    `${stats.teams} equipos · ${stats.players} jugadores · ${stats.scoredMatches} partidos con marcador.\n\n` +
                    `Se descargará una copia del estado actual de Supabase antes de reemplazarlo. ¿Continuar?`
                );
                if (!ok) return;

                await backupCloudBeforeDestructiveWrite('supabase-antes-de-importar');
                rootState = normalized;
                activateLeague(rootState.activeLeagueId);
                const saved = await saveToSupabase();
                if (!saved) throw new Error('Supabase rechazó el guardado.');
                renderAll();
                applyAdminUiRestrictions();
                showToast('Datos importados y guardados en Supabase.');
            } catch (error) {
                console.error('Import error:', error);
                alert('No se pudo importar el archivo JSON. ' + (error?.message || 'Verifica que sea una copia válida.'));
            } finally {
                if (event?.target) event.target.value = '';
            }
        };

        async function trySeedCloudFromLocalStorage() {
            // DESACTIVADO A PROPÓSITO:
            // Nunca se sube automáticamente localStorage a Supabase.
            // Toda importación/restauración requiere una acción explícita del administrador.
            return false;
        }

        window.migrateLocalDataToSupabase = async function() {
            if (!adminActionAllowed()) {
                showToast('Solo el administrador puede migrar datos locales.');
                return false;
            }

            try {
                let sourcePayload = null;
                const candidates = [
                    localStorage.getItem(STORAGE_KEY),
                    localStorage.getItem(CLOUD_CACHE_KEY),
                    localStorage.getItem(PRE_RESTORE_BACKUP_KEY)
                ].filter(Boolean);

                for (const candidate of candidates) {
                    try {
                        const parsed = JSON.parse(candidate);
                        if (parsed && (Array.isArray(parsed.leagues) || Array.isArray(parsed.teams))) {
                            sourcePayload = parsed;
                            break;
                        }
                    } catch (_) {}
                }

                if (!sourcePayload && rootState) {
                    sourcePayload = getPersistableState();
                }
                if (!sourcePayload) {
                    sourcePayload = RECOVERED_DATA;
                }

                const normalized = normalizeRootState(sourcePayload);
                const rootPayload = deepClone(normalized);

                if (!confirm(
                    `Se subirán todas las temporadas del respaldo local a Supabase.\n\n` +
                    `${rootPayload.leagues.length} temporadas · ` +
                    `${rootPayload.leagues.reduce((total, league) => total + (league.teams?.length || 0), 0)} equipos.\n\n¿Continuar?`
                )) return false;

                await migrateSupabasePayload(rootPayload);
                rootState = normalizeRootState(rootPayload);
                activateLeague(rootPayload.activeLeagueId);
                lastCloudSnapshot = deepClone(rootPayload);
                lastCloudSnapshotSignature = getCloudStateSignature(rootPayload);
                lastCloudMergeBaseline = getPersistableState();
                cloudDataNeedsRestore = false;
                renderAll();
                applyAdminUiRestrictions();
                showToast('Datos locales migrados correctamente a Supabase.');
                return true;
            } catch (error) {
                console.error('Supabase migration error:', error);
                alert('No se pudieron migrar los datos locales: ' + (error?.message || 'Error desconocido'));
                return false;
            }
        };

        async function initApplication() {
            try {
                const app = window.supabaseApp = window.supabaseApp || createSupabaseClient(supabaseConfig);
                auth = getAuth(app);
                supabase = app?.placeholder ? null : app;
                storage = getStorage(app);

                installAdminGuards();

                onAuthStateChanged(auth, (user) => {
                    currentUser = user;
                    isAdmin = isAuthenticatedUser(currentUser?.id);

                    if (!isAdmin && appState) {
                        applyViewerEliminationSelection(appState);
                    }

                    applyAdminMode();

                    if (appState) {
                        renderCompetitionSelectors();
                        if (document.getElementById('tab-eliminatoria')?.classList.contains('active')) {
                            renderBracket();
                            applyCurrentEliminationBackground();
                        }
                        applyAdminUiRestrictions();
                    }

                    if (isAdmin && supabase) {
                        if (cloudDataNeedsRestore) {
                            showToast('Supabase todavía tiene el estado vacío. Pulsa "Restaurar liga" para guardar la recuperación.');
                        }
                    }
                });

                await setupDataConnection();
            } catch (error) {
                console.error("Initialization error:", error);
                loadingScreen.innerHTML = `<i class="fa-solid fa-triangle-exclamation text-5xl text-red-400 mb-4"></i><h2 class="text-xl font-semibold">Error al inicializar</h2><p class="text-slate-300 mt-2 text-sm">${error.message}</p>`;
            }
        }

        async function setupDataConnection() {
            if (!supabase) {
                useRecoveredDataInViewer('Completa la Publishable Key para conectar Supabase.');
                return;
            }

            try {
                const initialCloudData = await readLeagueData(supabase);

                if (initialCloudData && !looksLikeAccidentalEmptyState(initialCloudData)) {
                    applyRemoteState(() => {
                        rootState = normalizeRootState(initialCloudData);
                        selectLatestLeagueAsDefault(rootState);
                        lastCloudSnapshot = deepClone(initialCloudData);
                        lastCloudSnapshotSignature = getCloudStateSignature(initialCloudData);
                        cloudDataNeedsRestore = false;
                        activateLeague(rootState.activeLeagueId);
                        loadingScreen.style.display = 'none';
                        renderAll();
                        applyAdminMode();
                        lastCloudMergeBaseline = getPersistableState();
                        safeSetLocalStorage(CLOUD_CACHE_KEY, lastCloudSnapshotSignature || JSON.stringify(lastCloudMergeBaseline));
                    });
                } else {
                    cloudDataNeedsRestore = true;
                    // Si Supabase no existe o contiene exactamente el estado vacío accidental,
                    // mostramos la copia recuperada SIN escribir nada en la nube.
                    useRecoveredDataInViewer(
                        initialCloudData
                            ? 'Mostrando la liga recuperada. El administrador debe pulsar "Restaurar liga" una sola vez.'
                            : 'Mostrando la liga recuperada. Supabase aún no tiene datos.'
                    );
                }

                startListening();
            } catch (err) {
                console.error("Error reading Supabase:", err);
                // Un fallo de red jamás debe dejar la liga en blanco.
                useRecoveredDataInViewer('Sin conexión a Supabase: mostrando la copia recuperada localmente.');
                startListening();
            }
        }

        function startListening() {
            if (unsubscribe) unsubscribe();
            unsubscribe = subscribeLeagueData(supabase, (raw) => applyRemoteState(() => {
                if (looksLikeAccidentalEmptyState(raw)) {
                    cloudDataNeedsRestore = true;
                    // Ignora el documento vacío accidental. Mantiene la recuperación visible.
                    if (!rootState || looksLikeAccidentalEmptyState(getPersistableState())) {
                        useRecoveredDataInViewer();
                    }
                    if (isAdmin) {
                        showToast('Supabase sigue vacío. Pulsa "Restaurar liga" para publicar la recuperación.');
                    }
                    return;
                }

                const rawSignature = getCloudStateSignature(raw);

                if (rawSignature && rawSignature === lastCloudSnapshotSignature) {
                    safeSetLocalStorage(CLOUD_CACHE_KEY, rawSignature);
                    return;
                }

                if (rawSignature && isRecentLocalWriteSignature(rawSignature)) {
                    return;
                }

                // Conservamos la navegación LOCAL del espectador antes de sustituir
                // el estado recibido desde Supabase.
                const viewerLeagueId = !isAdmin ? appState?.id : null;
                const viewerEditionId = !isAdmin ? appState?.activeBracketId : null;

                if (!isAdmin && viewerLeagueId && viewerEditionId) {
                    rememberViewerEliminationSelection(viewerLeagueId, viewerEditionId);
                }

                lastCloudSnapshot = deepClone(raw);
                lastCloudSnapshotSignature = rawSignature;
                cloudDataNeedsRestore = false;
                const incoming = normalizeRootState(raw);

                // El activeLeagueId/activeBracketId guardados por el administrador
                // son su navegación, no la del espectador.
                if (!isAdmin && viewerLeagueId && incoming.leagues.some(league => league.id === viewerLeagueId)) {
                    incoming.activeLeagueId = viewerLeagueId;
                }

                const previousLeagueId = appState?.id;
                rootState = incoming;
                activateLeague(rootState.activeLeagueId, previousLeagueId !== rootState.activeLeagueId);

                if (!isAdmin) {
                    applyViewerEliminationSelection(appState, viewerEditionId);
                }

                safeSetLocalStorage(CLOUD_CACHE_KEY, rawSignature || JSON.stringify(getPersistableState()));
                renderAll();
                applyAdminUiRestrictions();
                lastCloudMergeBaseline = getPersistableState();
            }), (error) => {
                console.error("Snapshot error:", error);
                showToast('No se pudo sincronizar con Supabase. Se mantiene la última copia segura.');
            });
        }

        function prepareAppImage(img) {
            if (!img || img.tagName !== 'IMG') return;

            // Muchas fotos de jugadores vienen de servidores que bloquean hotlinking.
            // Forzamos no-referrer también vía propiedad DOM como segunda defensa.
            img.referrerPolicy = 'no-referrer';

            if (!img.hasAttribute('decoding')) {
                img.decoding = 'async';
            }
        }

        function applyImageReferrerPolicy(root = document) {
            if (!root) return;
            if (root.tagName === 'IMG') prepareAppImage(root);
            const images = root.querySelectorAll ? root.querySelectorAll('img') : [];
            images.forEach(prepareAppImage);
        }

        const pendingImageRoots = new Set();
        let pendingImageFrame = null;

        function flushPendingImageRoots() {
            pendingImageFrame = null;
            const roots = [...pendingImageRoots];
            pendingImageRoots.clear();
            roots.forEach(applyImageReferrerPolicy);
        }

        const externalImageObserver = new MutationObserver((mutations) => {
            mutations.forEach(mutation => {
                mutation.addedNodes.forEach(node => {
                    if (node.nodeType === 1) pendingImageRoots.add(node);
                });
            });

            if (pendingImageRoots.size && pendingImageFrame === null) {
                pendingImageFrame = requestAnimationFrame(flushPendingImageRoots);
            }
        });

        window.addEventListener('DOMContentLoaded', () => {
            applyImageReferrerPolicy(document);
            externalImageObserver.observe(document.body, { childList: true, subtree: true });

            // DOMContentLoaded ya garantiza que el DOM está listo.
            initApplication();
        });
