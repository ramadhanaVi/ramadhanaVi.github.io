(function() {
    'use strict';

    // 1. Disable Right Click
    document.addEventListener('contextmenu', function(e) {
        e.preventDefault();
        return false;
    });

    // 2. Disable F12 dan shortcut DevTools lainnya
    document.addEventListener('keydown', function(e) {
        // F12
        if (e.keyCode === 123) {
            e.preventDefault();
            return false;
        }
        
        // Ctrl+Shift+I (DevTools)
        if (e.ctrlKey && e.shiftKey && e.keyCode === 73) {
            e.preventDefault();
            return false;
        }
        
        // Ctrl+Shift+J (Console)
        if (e.ctrlKey && e.shiftKey && e.keyCode === 74) {
            e.preventDefault();
            return false;
        }
        
        // Ctrl+U (View Source)
        if (e.ctrlKey && e.keyCode === 85) {
            e.preventDefault();
            return false;
        }
        
        // Ctrl+Shift+C (Inspect Element)
        if (e.ctrlKey && e.shiftKey && e.keyCode === 67) {
            e.preventDefault();
            return false;
        }
        
        // Ctrl+S (Save Page)
        if (e.ctrlKey && e.keyCode === 83) {
            e.preventDefault();
            return false;
        }
        
        // Ctrl+A (Select All)
        if (e.ctrlKey && e.keyCode === 65) {
            e.preventDefault();
            return false;
        }
        
        // Ctrl+P (Print)
        if (e.ctrlKey && e.keyCode === 80) {
            e.preventDefault();
            return false;
        }
    });

    // 3. Deteksi DevTools dengan mengukur performa
    let devtools = {
        open: false,
        orientation: null
    };

    const threshold = 160;

    setInterval(function() {
        if (window.outerHeight - window.innerHeight > threshold || 
            window.outerWidth - window.innerWidth > threshold) {
            if (!devtools.open) {
                devtools.open = true;
                document.body.innerHTML = `
                    <div style="
                        position: fixed;
                        top: 0;
                        left: 0;
                        width: 100%;
                        height: 100%;
                        background: #ff0000;
                        color: white;
                        display: flex;
                        justify-content: center;
                        align-items: center;
                        font-size: 2em;
                        font-family: Arial, sans-serif;
                        z-index: 999999;
                    ">
                        🚫 AKSES DITOLAK 🚫<br>
                        <small style="font-size: 0.5em;">Developer Tools Terdeteksi!</small>
                    </div>
                `;
                // Redirect atau reload halaman
                setTimeout(() => {
                    window.location.reload();
                }, 2000);
            }
        } else {
            devtools.open = false;
        }
    }, 500);

    // 4. Deteksi DevTools dengan console.log timing
    let start = +new Date();
    let check = function() {
        let end = +new Date();
        if (end - start > 100) {
            document.body.innerHTML = `
                <div style="
                    position: fixed;
                    top: 0;
                    left: 0;
                    width: 100%;
                    height: 100%;
                    background: #ff0000;
                    color: white;
                    display: flex;
                    justify-content: center;
                    align-items: center;
                    font-size: 2em;
                    font-family: Arial, sans-serif;
                    z-index: 999999;
                ">
                    🚫 AKSES DITOLAK 🚫<br>
                    <small style="font-size: 0.5em;">Console Terdeteksi!</small>
                </div>
            `;
            setTimeout(() => {
                window.location.href = 'about:blank';
            }, 1000);
        }
        start = +new Date();
    };
    
    // Jalankan deteksi console secara berkala
    setInterval(function() {
        console.log('%c', check);
        console.clear && console.clear();
    }, 1000);

    // 5. Anti Select Text
    document.addEventListener('selectstart', function(e) {
        e.preventDefault();
        return false;
    });

    // 6. Anti Drag
    document.addEventListener('dragstart', function(e) {
        e.preventDefault();
        return false;
    });

    // 7. Anti Copy
    document.addEventListener('copy', function(e) {
        e.preventDefault();
        return false;
    });

    // 8. Disable text selection dengan CSS
    const style = document.createElement('style');
    style.innerHTML = `
        * {
            -webkit-user-select: none !important;
            -moz-user-select: none !important;
            -ms-user-select: none !important;
            user-select: none !important;
            -webkit-touch-callout: none !important;
            -webkit-tap-highlight-color: transparent !important;
        }
        
        input, textarea {
            -webkit-user-select: text !important;
            -moz-user-select: text !important;
            -ms-user-select: text !important;
            user-select: text !important;
        }
    `;
    document.head.appendChild(style);

    // // 9. Deteksi resize window (kemungkinan DevTools dibuka)
    // let windowHeight = window.innerHeight;
    // let windowWidth = window.innerWidth;
    
    // window.addEventListener('resize', function() {
    //     if (window.innerHeight < windowHeight * 0.7 || 
    //         window.innerWidth < windowWidth * 0.7) {
            
    //         document.body.innerHTML = `
    //             <div style="
    //                 position: fixed;
    //                 top: 0;
    //                 left: 0;
    //                 width: 100%;
    //                 height: 100%;
    //                 background: #ff0000;
    //                 color: white;
    //                 display: flex;
    //                 justify-content: center;
    //                 align-items: center;
    //                 font-size: 2em;
    //                 font-family: Arial, sans-serif;
    //                 z-index: 999999;
    //             ">
    //                 🚫 UKURAN WINDOW TIDAK VALID 🚫
    //             </div>
    //         `;
    //     }
    // });

    // 10. Deteksi blur/focus (berpindah window)
    let blurCount = 0;
    window.addEventListener('blur', function() {
        blurCount++;
        if (blurCount > 3) {
            document.body.innerHTML = `
                <div style="
                    position: fixed;
                    top: 0;
                    left: 0;
                    width: 100%;
                    height: 100%;
                    background: #ff0000;
                    color: white;
                    display: flex;
                    justify-content: center;
                    align-items: center;
                    font-size: 2em;
                    font-family: Arial, sans-serif;
                    z-index: 999999;
                ">
                    🚫 TERLALU BANYAK BERPINDAH WINDOW 🚫
                </div>
            `;
        }
    });

    // 11. Override console methods
    const noop = function() {};
    const consoleAPI = ['assert', 'clear', 'count', 'debug', 'dir', 'dirxml', 'error', 'exception', 'group', 'groupCollapsed', 'groupEnd', 'info', 'log', 'markTimeline', 'profile', 'profileEnd', 'table', 'time', 'timeEnd', 'timeStamp', 'trace', 'warn'];
    
    for (let i = 0; i < consoleAPI.length; i++) {
        window.console[consoleAPI[i]] = noop;
    }

    // 12. Anti debugger
    setInterval(function() {
        debugger;
    }, 100);

    // 13. Deteksi DevTools dengan element inspection
    let element = new Image();
    let devToolsOpen = false;
    
    element.__defineGetter__('id', function() {
        devToolsOpen = true;
        document.body.innerHTML = `
            <div style="
                position: fixed;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                background: #ff0000;
                color: white;
                display: flex;
                justify-content: center;
                align-items: center;
                font-size: 2em;
                font-family: Arial, sans-serif;
                z-index: 999999;
            ">
                🚫 INSPECTION TERDETEKSI 🚫
            </div>
        `;
    });
    
    setInterval(function() {
        if (!devToolsOpen) {
            console.log(element);
            console.clear && console.clear();
        }
    }, 1000);

})();

// ===== TAMBAHAN: PROTEKSI SUMBER KODE =====

// Encode/Obfuscate teks penting
function encodeText(text) {
    return btoa(text).split('').reverse().join('');
}

// Decode teks
function decodeText(encodedText) {
    return atob(encodedText.split('').reverse().join(''));
}

// Disable text selection pada elemen tertentu
function disableSelection(element) {
    element.style.webkitUserSelect = 'none';
    element.style.mozUserSelect = 'none';
    element.style.msUserSelect = 'none';
    element.style.userSelect = 'none';
    element.style.webkitTouchCallout = 'none';
    element.style.webkitTapHighlightColor = 'transparent';
}

// Warning ketika halaman di-load
window.addEventListener('load', function() {
    console.warn('⚠️ PERINGATAN: Menggunakan Developer Tools pada halaman ini melanggar Syarat dan Ketentuan!');
});

// Pesan tersembunyi untuk developer
console.log('%c🛡️ PROTECTED CONTENT', 'color: red; font-size: 2em; font-weight: bold;');
console.log('%cJika Anda melihat pesan ini, berarti Anda mencoba mengakses Developer Tools.', 'color: orange; font-size: 1.2em;');
console.log('%cHarap hentikan aktivitas ini dan gunakan aplikasi sesuai dengan yang dimaksudkan.', 'color: red;');