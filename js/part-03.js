
        // Shared, browser-permitted hardware information for POST and Task Manager.
        window.AetherHardware = {
            threads: navigator.hardwareConcurrency || null,
            ram: navigator.deviceMemory || null,
            battery: null, storage: null,
            storageReady: (navigator.storage && navigator.storage.estimate ? navigator.storage.estimate().catch(() => null) : Promise.resolve(null))
        };
        window.AetherHardware.storageReady.then(v => { window.AetherHardware.storage = v; });
    