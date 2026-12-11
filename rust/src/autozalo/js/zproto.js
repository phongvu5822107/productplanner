// AutoZalo P5 (`syncMessages`): libzproto, module WASM mã hoá của Zalo Web, chạy trong isolated world "autozalo" của tab
// chat.zalo.me. Phần nối là bản port `instantiate()` của `sync/zproto.ts` (zca-js @7d514b9) cho trình duyệt, giữ tên biến
// của zca-js; cách dùng theo `sync/session.ts`. Khoá riêng (định danh, tạm) và `sessionRecord` chỉ nằm trong bộ nhớ của
// world này: hàm nào cũng trả JSON thuần chỉ gồm khoá công khai hoặc bản rõ (còn nén zstd) dạng base64; lỗi → `{loi}`;
// lần đồng bộ không còn (world mới sau khi tab tải lại) → `{loi: "mat_lan"}`; lỗi tương thích → `{loi: "khong_khop: …"}`.
// `dong_bo_tab.rs` nhúng nguyên file vào `if (!globalThis.__azZproto) { … }` của một hàm async: file chỉ có một câu lệnh
// gán, không import/export, không `return`/`await` ở mức ngoài cùng.
globalThis.__azZproto = (() => {
    "use strict";

    const ZALO_WEB_URL = "https://chat.zalo.me/";
    const MAT_LAN = "mat_lan";
    // Rust chờ mỗi lời gọi 60 s; tải tệp tự dừng sớm hơn để lỗi hết giờ đến từ trong tab
    const HET_GIO_TAI_MS = 55000;

    const REQUIRED_EXPORTS = [
        "memory",
        "__wbindgen_add_to_stack_pointer",
        "__wbindgen_export_0", // lưu ngoại lệ JS vừa ném
        "__wbindgen_export_1", // free
        "__wbindgen_export_2", // malloc
        "__wbindgen_export_3", // realloc
        "zprotoEd25519GenerateKeyPair",
        "zprotoed25519keypair_publicKey",
        "zprotoed25519keypair_privateKey",
        "__wbg_zprotoed25519keypair_free",
        "zprotoSync2DecryptMetadata",
        "zprotosyncmetadatadecrypted_sessionId",
        "zprotosyncmetadatadecrypted_plaintext",
        "zprotosyncmetadatadecrypted_senderIdentity",
        "zprotosyncmetadatadecrypted_sessionRecord",
        "__wbg_zprotosyncmetadatadecrypted_free",
        "zprotoSync2DecryptMessage",
        "zprotosyncmessagedecrypted_sessionId",
        "zprotosyncmessagedecrypted_plaintext",
        "__wbg_zprotosyncmessagedecrypted_free",
    ];

    // `unsupported()` của zca-js: libzproto (hay cách Zalo Web nạp nó) đã đổi, bản port không còn khớp
    const unsupported = (detail) => Object.assign(new Error(detail), { khongKhop: true });
    // `ZaloApiError` của zca-js
    const loi = (message) => new Error(message);
    const moTa = (error) =>
        typeof error?.message === "string"
            ? error.name && error.name !== "Error"
                ? `${error.name}: ${error.message}`
                : error.message
            : String(error);

    /**
     * Khởi tạo module wasm-bindgen: port `instantiate()` của zca-js. Khác bản Node: biên dịch và khởi tạo bất đồng bộ
     * (trên luồng chính Chrome giới hạn cỡ module của `new WebAssembly.Module`/`Instance` đồng bộ); không có
     * `node:crypto` (`require`, `randomFillSync` báo lỗi như glue gốc trong trình duyệt), số ngẫu nhiên lấy từ
     * `crypto.getRandomValues` của `globalThis`.
     */
    async function instantiate(bytes) {
        // gán khi module đã khởi tạo, các import dưới đây đóng qua biến này
        let wasm;
        let lastPanic = "";

        // ---- bảng đối tượng JS dùng chung với module wasm ----
        const heap = new Array(128).fill(undefined);
        heap.push(undefined, null, true, false);
        let heapNext = heap.length;

        const getObject = (idx) => heap[idx];
        const addHeapObject = (obj) => {
            if (heapNext === heap.length) heap.push(heap.length + 1);
            const idx = heapNext;
            heapNext = heap[idx];
            heap[idx] = obj;
            return idx;
        };
        const takeObject = (idx) => {
            const obj = getObject(idx);
            if (idx >= 132) {
                heap[idx] = heapNext;
                heapNext = idx;
            }
            return obj;
        };

        // ---- đọc/ghi bộ nhớ ----
        const textDecoder = new TextDecoder("utf-8", { ignoreBOM: true, fatal: true });
        const textEncoder = new TextEncoder();
        const memU8 = () => new Uint8Array(wasm.memory.buffer);
        const memView = () => new DataView(wasm.memory.buffer);
        const getString = (ptr, len) => textDecoder.decode(memU8().subarray(ptr >>> 0, (ptr >>> 0) + len));

        let lastLength = 0;
        const passBytes = (data) => {
            const ptr = wasm.__wbindgen_export_2(data.length, 1) >>> 0;
            memU8().set(data, ptr);
            lastLength = data.length;
            return ptr;
        };
        const passString = (value) => passBytes(textEncoder.encode(value));

        const handleError = (fn) => {
            try {
                return fn();
            } catch (error) {
                wasm.__wbindgen_export_0(addHeapObject(error));
                return undefined;
            }
        };

        // ---- import ----
        // wasm-bindgen thêm hash chữ ký vào tên mọi import, vd. `__wbg_buffer_609cc3eee51ed158`.
        const exact = {
            __wbg_new_405e22f390576ce2: () => addHeapObject(new Object()),
            __wbg_new_78feb108b6472713: () => addHeapObject([]),
            __wbg_new_8a6f238a6ece86ea: () => addHeapObject(new Error()),
            __wbg_new_a12002a7f91c75be: (a) => addHeapObject(new Uint8Array(getObject(a))),
            __wbg_call_672a4d21634d4a24: (a, b) =>
                handleError(() => addHeapObject(Reflect.apply(getObject(a), getObject(b), []))),
            __wbg_call_7cccdd69e0791ae2: (a, b, c) =>
                handleError(() => addHeapObject(Reflect.apply(getObject(a), getObject(b), [getObject(c)]))),
            __wbg_set_3f1d0b984ed272ed: (a, b, c) => {
                getObject(a)[takeObject(b)] = takeObject(c);
            },
            __wbg_set_65595bdd868b3009: (a, b, c) => {
                getObject(a).set(getObject(b), c >>> 0);
            },
        };
        // import mà tên (bỏ hash) không nhập nhằng
        const byName = {
            __wbg_apply: (a, b, c) =>
                handleError(() => addHeapObject(Reflect.apply(getObject(a), getObject(b), getObject(c)))),
            __wbg_buffer: (a) => addHeapObject(getObject(a).buffer),
            __wbg_crypto: (a) => addHeapObject(getObject(a).crypto),
            __wbg_msCrypto: (a) => addHeapObject(getObject(a).msCrypto),
            __wbg_error: (ptr, len) => {
                try {
                    // console_error_panic_hook: giữ thông báo, gắn vào lỗi ném ra ngay sau đó
                    lastPanic = getString(ptr, len);
                } finally {
                    wasm.__wbindgen_export_1(ptr, len, 1);
                }
            },
            __wbg_getRandomValues: (a, b) =>
                handleError(() => {
                    getObject(a).getRandomValues(getObject(b));
                }),
            // chỉ có ở Node (`node:crypto`); trong trình duyệt module dùng `crypto.getRandomValues`
            __wbg_randomFillSync: (a, b) =>
                handleError(() => {
                    takeObject(b);
                    throw new Error("randomFillSync (node:crypto) không có trong trình duyệt");
                }),
            __wbg_newnoargs: (ptr, len) => addHeapObject(new Function(getString(ptr, len))),
            __wbg_newwithbyteoffsetandlength: (a, b, c) =>
                addHeapObject(new Uint8Array(getObject(a), b >>> 0, c >>> 0)),
            __wbg_newwithlength: (a) => addHeapObject(new Uint8Array(a >>> 0)),
            __wbg_node: (a) => addHeapObject(getObject(a).node),
            __wbg_process: (a) => addHeapObject(getObject(a).process),
            __wbg_versions: (a) => addHeapObject(getObject(a).versions),
            __wbg_push: (a, b) => getObject(a).push(getObject(b)),
            // bản Node trả `require` để lấy "crypto"; trình duyệt không có `module.require`
            __wbg_require: () =>
                handleError(() => {
                    throw new Error("require (node:crypto) không có trong trình duyệt");
                }),
            __wbg_stack: (ret, a) => {
                const ptr = passString(String(getObject(a).stack));
                memView().setInt32(ret + 4, lastLength, true);
                memView().setInt32(ret + 0, ptr, true);
            },
            // trình duyệt không có `global` của Node
            __wbg_static_accessor_GLOBAL: () => 0,
            __wbg_static_accessor_GLOBAL_THIS: () => addHeapObject(globalThis),
            __wbg_static_accessor_SELF: () => 0,
            __wbg_static_accessor_WINDOW: () => 0,
            __wbg_subarray: (a, b, c) => addHeapObject(getObject(a).subarray(b >>> 0, c >>> 0)),
            __wbindgen_is_function: (a) => typeof getObject(a) === "function",
            __wbindgen_is_object: (a) => typeof getObject(a) === "object" && getObject(a) !== null,
            __wbindgen_is_string: (a) => typeof getObject(a) === "string",
            __wbindgen_is_undefined: (a) => getObject(a) === undefined,
            __wbindgen_memory: () => addHeapObject(wasm.memory),
            __wbindgen_number_new: (a) => addHeapObject(a),
            __wbindgen_object_clone_ref: (a) => addHeapObject(getObject(a)),
            __wbindgen_object_drop_ref: (a) => {
                takeObject(a);
            },
            __wbindgen_string_new: (ptr, len) => addHeapObject(getString(ptr, len)),
            __wbindgen_throw: (ptr, len) => {
                throw new Error(getString(ptr, len));
            },
        };

        const wasmModule = await WebAssembly.compile(bytes);
        const imports = {};
        for (const entry of WebAssembly.Module.imports(wasmModule)) {
            if (entry.kind !== "function") throw unsupported(`import không phải hàm ${entry.module}.${entry.name}`);
            const impl = exact[entry.name] ?? byName[entry.name] ?? byName[entry.name.replace(/_[0-9a-f]{16}$/, "")];
            if (!impl) throw unsupported(`import chưa biết ${entry.module}.${entry.name}`);
            (imports[entry.module] ??= {})[entry.name] = impl;
        }

        wasm = (await WebAssembly.instantiate(wasmModule, imports)).exports;
        for (const name of REQUIRED_EXPORTS) {
            if (!(name in wasm)) throw unsupported(`thiếu export ${name}`);
        }

        /** Gọi export trả `Result<con trỏ, JsValue>` qua vùng trả trên stack */
        const callForPointer = (fn) => {
            const retPtr = wasm.__wbindgen_add_to_stack_pointer(-16);
            try {
                try {
                    fn(retPtr);
                } catch (error) {
                    // module bị trap (WebAssembly.RuntimeError), thường ngay sau một thông báo panic
                    const detail = lastPanic || (error instanceof Error ? error.message : String(error));
                    lastPanic = "";
                    throw loi(`libzproto dừng đột ngột: ${detail}`);
                }
                const view = memView();
                const value = view.getInt32(retPtr + 0, true);
                const error = view.getInt32(retPtr + 4, true);
                const isError = view.getInt32(retPtr + 8, true);
                if (isError) {
                    const thrown = takeObject(error);
                    let detail;
                    if (thrown instanceof Error) detail = thrown.message;
                    else if (typeof thrown === "object" && thrown !== null) detail = JSON.stringify(thrown);
                    else detail = String(thrown);
                    throw loi(`libzproto báo lỗi: ${detail}`);
                }
                return value >>> 0;
            } finally {
                wasm.__wbindgen_add_to_stack_pointer(16);
            }
        };
        const readBytes = (getter, ptr) => takeObject(wasm[getter](ptr)).slice();

        return {
            generateKeyPair() {
                const ptr = callForPointer((ret) => wasm.zprotoEd25519GenerateKeyPair(ret));
                try {
                    return {
                        publicKey: readBytes("zprotoed25519keypair_publicKey", ptr),
                        privateKey: readBytes("zprotoed25519keypair_privateKey", ptr),
                    };
                } finally {
                    wasm.__wbg_zprotoed25519keypair_free(ptr, 0);
                }
            },
            decryptMetadata(ciphertext, identityKey, ephemeralPrivateKey) {
                const ptr = callForPointer((ret) => {
                    const p0 = passBytes(ciphertext);
                    const l0 = lastLength;
                    const p1 = passBytes(identityKey.publicKey);
                    const l1 = lastLength;
                    const p2 = passBytes(identityKey.privateKey);
                    const l2 = lastLength;
                    const p3 = passBytes(ephemeralPrivateKey);
                    const l3 = lastLength;
                    // cặp (ptr, len) cuối là chuỗi tuỳ chọn mà Zalo Web không bao giờ truyền
                    wasm.zprotoSync2DecryptMetadata(ret, p0, l0, p1, l1, p2, l2, p3, l3, 0, 0);
                });
                try {
                    return {
                        sessionId: readBytes("zprotosyncmetadatadecrypted_sessionId", ptr),
                        plaintext: readBytes("zprotosyncmetadatadecrypted_plaintext", ptr),
                        senderIdentity: readBytes("zprotosyncmetadatadecrypted_senderIdentity", ptr),
                        sessionRecord: readBytes("zprotosyncmetadatadecrypted_sessionRecord", ptr),
                    };
                } finally {
                    wasm.__wbg_zprotosyncmetadatadecrypted_free(ptr, 0);
                }
            },
            decryptMessage(ciphertext, sessionRecord) {
                const ptr = callForPointer((ret) => {
                    const p0 = passBytes(ciphertext);
                    const l0 = lastLength;
                    const p1 = passBytes(sessionRecord);
                    const l1 = lastLength;
                    wasm.zprotoSync2DecryptMessage(ret, p0, l0, p1, l1);
                });
                try {
                    return {
                        sessionId: readBytes("zprotosyncmessagedecrypted_sessionId", ptr),
                        plaintext: readBytes("zprotosyncmessagedecrypted_plaintext", ptr),
                    };
                } finally {
                    wasm.__wbg_zprotosyncmessagedecrypted_free(ptr, 0);
                }
            },
        };
    }

    /**
     * `fetchOk` của zca-js cho tệp tĩnh của Zalo Web (script worker, wasm), cookie như trang. Trình duyệt tự đặt các
     * header `sec-fetch-*` mà zca-js giả lập. HTTP 404: tệp HTML/worker trỏ tới không còn ở chỗ bản port tìm.
     */
    async function fetchOk(url, signal) {
        let response;
        try {
            response = await fetch(url, { signal });
        } catch (error) {
            throw loi(`Không tải được ${url}: ${moTa(error)}`);
        }
        if (response.status === 404) throw unsupported(`không có ${url} (HTTP 404)`);
        if (!response.ok) throw loi(`Không tải được ${url}: HTTP ${response.status}`);
        return response;
    }

    /**
     * `findWasmUrl` của zca-js từ bước thứ hai: HTML (Rust đọc trong tab, không tải lại) → sync-v2-worker.<hash>.js →
     * libs/libzproto_wasm_bg.<hash>.wasm, cả hai tương đối `https://chat.zalo.me/`.
     */
    async function findWasmUrl(urlWorker, signal) {
        if (typeof urlWorker !== "string" || !urlWorker) throw unsupported("thiếu script sync-v2-worker");
        const worker = await (await fetchOk(urlWorker, signal)).text();
        const wasmPath = worker.match(/libs\/libzproto_wasm_bg\.[0-9a-f]+\.wasm/)?.[0];
        if (!wasmPath) throw unsupported("không thấy libs/libzproto_wasm_bg.<hash>.wasm trong script sync-v2-worker");
        return new URL(wasmPath, ZALO_WEB_URL).href;
    }

    let cached = null;
    let pending = null;

    /** `loadZProto` của zca-js: tải và khởi tạo một lần cho mỗi isolated world */
    async function loadZProto(urlWorker) {
        if (cached) return cached;
        if (pending) return pending;

        pending = (async () => {
            const signal = AbortSignal.timeout(HET_GIO_TAI_MS);
            const url = await findWasmUrl(urlWorker, signal);
            const bytes = new Uint8Array(await (await fetchOk(url, signal)).arrayBuffer());
            cached = await instantiate(bytes);
            return cached;
        })();

        try {
            return await pending;
        } finally {
            pending = null;
        }
    }

    /** `splitChunks` của session.ts: tệp đồng bộ là dãy `[độ dài uint32 little endian][khúc mã hoá]` */
    function splitChunks(file) {
        const view = new DataView(file.buffer, file.byteOffset, file.byteLength);
        const chunks = [];

        let offset = 0;
        while (offset + 4 <= file.byteLength) {
            const length = view.getUint32(offset, true);
            offset += 4;
            if (offset + length > file.byteLength) throw loi("Dữ liệu đồng bộ hỏng: khúc bị cắt");
            chunks.push(file.subarray(offset, offset + length));
            offset += length;
        }

        return chunks;
    }

    /** `download` của session.ts: `request(…, raw = true)` của zca-js không gửi cookie */
    async function download(url) {
        let response;
        let file;
        try {
            response = await fetch(url, { credentials: "omit", signal: AbortSignal.timeout(HET_GIO_TAI_MS) });
            if (response.ok) file = new Uint8Array(await response.arrayBuffer());
        } catch (error) {
            throw loi(`Không tải được dữ liệu đồng bộ: ${moTa(error)}`);
        }
        if (!response.ok) throw loi(`Không tải được dữ liệu đồng bộ: HTTP ${response.status}`);
        return file;
    }

    const toBase64 = (bytes) => {
        let s = "";
        for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
        return btoa(s);
    };

    /**
     * Các lần đồng bộ đang mở: idLan → { identityKey (cặp khoá định danh, một cho cả lần như `syncMessages`),
     * phien: syncId → { ephemeralPrivateKey (khoá riêng tạm của yêu cầu), sessionRecord (từ lô metadata của yêu cầu) } }.
     */
    const cacLan = new Map();

    const xoaPhien = (phien) => {
        phien.ephemeralPrivateKey.fill(0);
        phien.sessionRecord?.fill(0);
    };
    /** Xoá trắng rồi bỏ mọi khoá và `sessionRecord` của lần; trả `false` nếu không có lần này */
    const xoaLan = (idLan) => {
        const lan = cacLan.get(idLan);
        if (!lan) return false;
        cacLan.delete(idLan);
        for (const phien of lan.phien.values()) xoaPhien(phien);
        lan.phien.clear();
        lan.identityKey.privateKey.fill(0);
        return true;
    };

    /** Chạy `f`, mọi lỗi thành `{loi}` */
    const traLoi = async (f) => {
        try {
            return await f();
        } catch (error) {
            if (error?.khongKhop) return { loi: `khong_khop: ${error.message}` };
            return { loi: moTa(error) };
        }
    };

    return {
        /** Tải script worker, tìm và khởi tạo libzproto (một lần cho mỗi world) → `{}` */
        nap: (urlWorker) =>
            traLoi(async () => {
                await loadZProto(urlWorker);
                return {};
            }),

        /** Mở lần đồng bộ `idLan` (mở lại cùng id thì xoá lần cũ) với cặp khoá định danh mới → `{ik}` */
        moLan: (idLan) =>
            traLoi(async () => {
                if (!cached) return { loi: MAT_LAN };
                xoaLan(idLan);
                const identityKey = cached.generateKeyPair();
                cacLan.set(idLan, { identityKey, phien: new Map() });
                return { ik: toBase64(identityKey.publicKey) };
            }),

        /** Cặp khoá tạm cho yêu cầu `syncId` của lần (như `runSyncSession`) → `{ek}` */
        khoaTam: (idLan, syncId) =>
            traLoi(async () => {
                const lan = cacLan.get(idLan);
                if (!cached || !lan) return { loi: MAT_LAN };
                const cu = lan.phien.get(syncId);
                if (cu) {
                    lan.phien.delete(syncId);
                    xoaPhien(cu);
                }
                const ephemeralKey = cached.generateKeyPair();
                lan.phien.set(syncId, { ephemeralPrivateKey: ephemeralKey.privateKey, sessionRecord: null });
                return { ek: toBase64(ephemeralKey.publicKey) };
            }),

        /**
         * Tải lô `msgUrl` của yêu cầu `syncId` và giải từng khúc như phần cuối `runSyncSession`: lô metadata đặt
         * `sessionRecord` của yêu cầu (bỏ bản rõ rỗng), lô tin giải bằng `sessionRecord` đó → `{ban_ro: [base64…]}`.
         */
        giaiLo: (idLan, syncId, msgUrl, laMetadata) =>
            traLoi(async () => {
                const lan = cacLan.get(idLan);
                if (!cached || !lan) return { loi: MAT_LAN };
                const phien = lan.phien.get(syncId);
                if (!phien) return { loi: `Yêu cầu đồng bộ ${syncId} chưa có khoá tạm` };
                if (!laMetadata && !phien.sessionRecord) {
                    return { loi: "Điện thoại chưa gửi khoá để giải dữ liệu đồng bộ" };
                }
                const file = await download(msgUrl);
                // lần đã đóng (hay mở lại) trong lúc tải
                if (cacLan.get(idLan) !== lan || lan.phien.get(syncId) !== phien) return { loi: MAT_LAN };

                const plaintexts = [];
                for (const chunk of splitChunks(file)) {
                    if (laMetadata) {
                        const decrypted = cached.decryptMetadata(chunk, lan.identityKey, phien.ephemeralPrivateKey);
                        phien.sessionRecord = decrypted.sessionRecord;
                        if (decrypted.plaintext.length > 0) plaintexts.push(decrypted.plaintext);
                    } else {
                        plaintexts.push(cached.decryptMessage(chunk, phien.sessionRecord).plaintext);
                    }
                }
                return { ban_ro: plaintexts.map(toBase64) };
            }),

        /** Xoá mọi khoá và `sessionRecord` của lần → `{}` */
        dongLan: (idLan) => traLoi(async () => (xoaLan(idLan) ? {} : { loi: MAT_LAN })),
    };
})();
