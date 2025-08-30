        // Konfigurasi angka (bisa diubah sesuai kebutuhan)
        const MIN_NUMBER = 1;
        const MAX_NUMBER = 100;

        let currentAnswer = 0;
        let correctAnswers = 0;
        let totalQuestions = 1;
        let startTime = Date.now();
        let timerInterval;
        let currentQuestionText = '';
        let currentQuestionData = null;
        let selectedVoice = null;
        let voicesLoaded = false;
        let ttsInitialized = false;
        let isMobileDevice = false;

        // Deteksi perangkat mobile
        function detectMobileDevice() {
            isMobileDevice = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) ||
                        (navigator.maxTouchPoints && navigator.maxTouchPoints > 2 && /MacIntel/.test(navigator.platform));
            
            if (isMobileDevice) {
                const mobileEl = document.querySelector('.mobile-only');
                const desktopEl = document.querySelector('.desktop-only');
                if (mobileEl) mobileEl.style.display = 'block';
                if (desktopEl) desktopEl.style.display = 'none';
            } else {
                const mobileEl = document.querySelector('.mobile-only');
                const desktopEl = document.querySelector('.desktop-only');
                if (desktopEl) desktopEl.style.display = 'inline';
                if (mobileEl) mobileEl.style.display = 'none';
            }
        }

        // Panduan install suara Indonesia
        function installIndonesianVoice() {
            const instructions = `
        Cara Install Suara Bahasa Indonesia:

        WINDOWS:
        1. Buka Settings (Windows + I)
        2. Pilih Time & Language
        3. Pilih Language
        4. Klik "Add a language"
        5. Cari "Bahasa Indonesia"
        6. Install dengan centang opsi "Speech"
        7. Restart browser

        ANDROID:
        1. Buka Settings
        2. Pilih System > Language & Input
        3. Pilih Text-to-speech output
        4. Download Indonesian language pack

        iOS/MAC:
        1. System Preferences > Accessibility
        2. Spoken Content > System Voice
        3. Download Indonesian voice

        Setelah install, refresh halaman ini.
                `;
            
            alert(instructions);
        }

        // Inisialisasi TTS khusus untuk mobile
        function initializeTTS() {
            if (!ttsInitialized) {
                speak('Text to speech siap digunakan');
                ttsInitialized = true;
                updateVoiceStatus('✅ Text-to-speech telah diaktifkan');
            } else {
                speak('Text to speech sudah aktif');
            }
        }

        // Fungsi untuk mengkonversi teks matematika menjadi ucapan yang lebih natural
        function convertMathToSpeech(mathText) {
            let speechText = mathText;
            
            // Konversi tanda kurung buka dan tutup
            speechText = speechText.replace(/\(/g, ' buka kurung ');
            speechText = speechText.replace(/\)/g, ' tutup kurung ');
            
            // Tambahkan spasi di sekitar operator untuk mencegah gabungan angka
            speechText = speechText.replace(/(\d+)\s*\+\s*(\d+)/g, '$1 tambah $2');
            speechText = speechText.replace(/(\d+)\s*\-\s*(\d+)/g, '$1 kurang $2');
            speechText = speechText.replace(/(\d+)\s*\*\s*(\d+)/g, '$1 kali $2');
            speechText = speechText.replace(/(\d+)\s*×\s*(\d+)/g, '$1 kali $2');
            speechText = speechText.replace(/(\d+)\s*÷\s*(\d+)/g, '$1 bagi $2');
            speechText = speechText.replace(/(\d+)\s*\/\s*(\d+)/g, '$1 bagi $2');
            
            // Konversi simbol = menjadi "sama dengan"
            speechText = speechText.replace(/\s*=\s*/g, ' sama dengan ');
            
            // Konversi tanda tanya
            speechText = speechText.replace(/\?/g, ' tanda tanya');
            
            // Bersihkan spasi berlebih
            speechText = speechText.replace(/\s+/g, ' ').trim();
            
            return speechText;
        }

        // Fungsi khusus untuk mengkonversi tips pembagian agar TTS friendly
        function convertDivisionTipToSpeech(tipText) {
            let speechText = tipText;
            
            // Pattern untuk menangani "angka × berapa = angka"
            speechText = speechText.replace(/(\d+)\s*×\s*berapa\s*=\s*(\d+)/g, '$1 kali berapa yang hasilnya $2');
            
            // Pattern untuk menangani "berapa × angka = angka"  
            speechText = speechText.replace(/berapa\s*×\s*(\d+)\s*=\s*(\d+)/g, 'berapa kali $1 yang hasilnya $2');
            
            // Konversi sisa operator matematika
            speechText = convertMathToSpeech(speechText);
            
            return speechText;
        }

        // Fungsi khusus untuk membacakan soal
        function speakQuestion() {
            if (isMobileDevice && !ttsInitialized) {
                initializeTTS();
                setTimeout(() => {
                    const speechText = convertMathToSpeech(currentQuestionText);
                    speak(`Soal: ${speechText}. Berapa hasilnya?`);
                }, 500);
            } else {
                const speechText = convertMathToSpeech(currentQuestionText);
                speak(`Soal: ${speechText}. Berapa hasilnya?`);
            }
        }

        // Fungsi untuk mencari dan memilih suara terbaik
        function findBestVoice() {
            const voices = speechSynthesis.getVoices();
            
            const voicePreferences = [
                v => v.lang === 'id-ID',
                v => v.lang === 'id',
                v => v.lang.startsWith('id-'),
                v => v.name.toLowerCase().includes('indonesia'),
                v => v.lang === 'ms-MY',
                v => v.lang === 'ms-ID',
                v => v.lang === 'ms',
                v => (v.name.toLowerCase().includes('google') || v.name.toLowerCase().includes('microsoft')) && 
                    (v.lang.includes('id') || v.name.toLowerCase().includes('indonesia')),
                v => v.name.toLowerCase().includes('microsoft') && v.name.toLowerCase().includes('desktop'),
                v => v.name.toLowerCase().includes('google'),
                v => v.name.toLowerCase().includes('microsoft'),
                v => true
            ];

            for (let preference of voicePreferences) {
                const foundVoice = voices.find(preference);
                if (foundVoice) {
                    selectedVoice = foundVoice;
                    
                    if (foundVoice.lang.startsWith('id') || foundVoice.name.toLowerCase().includes('indonesia')) {
                        updateVoiceStatus(`✅ Menggunakan: ${foundVoice.name} (Bahasa Indonesia)`);
                    } else {
                        updateVoiceStatus(`⚠️ Menggunakan: ${foundVoice.name} (${foundVoice.lang}) - Tidak ada suara Indonesia`);
                    }
                    return foundVoice;
                }
            }

            updateVoiceStatus('❌ Tidak ada suara tersedia');
            return null;
        }

        // Update status suara di UI
        function updateVoiceStatus(message) {
            const statusElement = document.getElementById('voiceStatus');
            if (statusElement) {
                statusElement.textContent = message;
            }
        }

        // Fungsi Text-to-Speech yang ditingkatkan
        function speak(text) {
            speechSynthesis.cancel();
            
            if (isMobileDevice && !ttsInitialized) {
                updateVoiceStatus('⚠️ Tekan "Aktifkan Suara" terlebih dahulu');
                return;
            }
            
            setTimeout(() => {
                const utterance = new SpeechSynthesisUtterance(text);
                
                if (selectedVoice) {
                    utterance.voice = selectedVoice;
                    utterance.lang = selectedVoice.lang;
                } else {
                    utterance.lang = 'id-ID';
                }
                
                if (selectedVoice && selectedVoice.lang.startsWith('id')) {
                    utterance.rate = 0.85;
                    utterance.pitch = 1.0;
                } else {
                    utterance.rate = 0.6;
                    utterance.pitch = 0.9;
                }
                
                utterance.volume = 0.95;
                
                utterance.onerror = (event) => {
                    updateVoiceStatus('❌ Error saat memutar suara');
                };
                
                speechSynthesis.speak(utterance);
            }, 100);
        }

        // Fungsi untuk memuat dan mengatur suara
        function loadVoices() {
            const voices = speechSynthesis.getVoices();
            
            if (voices.length > 0 && !voicesLoaded) {
                voicesLoaded = true;
                findBestVoice();
            }
        }

        // Mulai timer
        function startTimer() {
            timerInterval = setInterval(() => {
                const elapsed = Math.floor((Date.now() - startTime) / 1000);
                const minutes = Math.floor(elapsed / 60);
                const seconds = elapsed % 60;
                document.getElementById('timer').textContent = 
                    `Waktu: ${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
            }, 1000);
        }

        // Generate random number dalam range
        function getRandomNumber() {
            return Math.floor(Math.random() * (MAX_NUMBER - MIN_NUMBER + 1)) + MIN_NUMBER;
        }

        // Generate random number untuk 3 angka (lebih kecil)
        function getSmallRandomNumber() {
            return Math.floor(Math.random() * 20) + 1; // 1-20
        }

        // Generate soal pembagian dengan hasil bilangan bulat
        function generateDivisionQuestion() {
            const result = Math.floor(Math.random() * 20) + 1; 
            const divisor = Math.floor(Math.random() * 9) + 2;
            const dividend = result * divisor;
            
            return {
                question: `${dividend} ÷ ${divisor} = ?`,
                answer: result,
                type: 'division',
                dividend: dividend,
                divisor: divisor,
                steps: [
                    `Soal: ${dividend} ÷ ${divisor}`,
                    `Kita cari berapa kali ${divisor} bisa masuk ke ${dividend}`,
                    `${divisor} × ${result} = ${dividend}`,
                    `Jadi ${dividend} ÷ ${divisor} = ${result}`
                ],
                quickTip: `Untuk pembagian, ingat tabel perkalian! ${divisor} × berapa yang hasilnya ${dividend}? Jawabannya adalah ${result}.`
            };
        }

        // Generate soal pembagian 3 angka dengan hasil bilangan bulat positif
        function generateThreeNumberDivisionQuestion() {
            // Strategi: Buat hasil akhir dulu, lalu buat soal mundur
            const finalResult = Math.floor(Math.random() * 15) + 1; // 1-15
            const firstNum = getSmallRandomNumber();
            const divisor = Math.floor(Math.random() * 5) + 2; // 2-6
            
            // Hitung dividend yang akan menghasilkan bilangan bulat
            const tempResult = finalResult * divisor - firstNum;
            if (tempResult <= 0) {
                // Jika negatif, ubah strategi
                const dividend = (finalResult + firstNum) * divisor;
                return {
                    question: `${dividend} ÷ ${divisor} - ${firstNum} = ?`,
                    answer: finalResult,
                    type: 'three_division',
                    numbers: [dividend, divisor, firstNum],
                    operations: ['÷', '-'],
                    steps: [
                        `Soal: ${dividend} ÷ ${divisor} - ${firstNum}`,
                        `Aturan: Kerjakan pembagian terlebih dahulu`,
                        `${dividend} ÷ ${divisor} = ${dividend / divisor}`,
                        `${dividend / divisor} - ${firstNum} = ${finalResult}`,
                        `Hasil akhir: ${finalResult}`
                    ],
                    quickTip: `Tips: Kerjakan pembagian dulu, baru pengurangan. ${dividend} bagi ${divisor} sama dengan ${dividend / divisor}, kemudian ${dividend / divisor} kurang ${firstNum} sama dengan ${finalResult}`
                };
            } else {
                const dividend = tempResult;
                return {
                    question: `${firstNum} + ${dividend} ÷ ${divisor} = ?`,
                    answer: finalResult,
                    type: 'three_division',
                    numbers: [firstNum, dividend, divisor],
                    operations: ['+', '÷'],
                    steps: [
                        `Soal: ${firstNum} + ${dividend} ÷ ${divisor}`,
                        `Aturan: Kerjakan pembagian terlebih dahulu`,
                        `${dividend} ÷ ${divisor} = ${dividend / divisor}`,
                        `${firstNum} + ${dividend / divisor} = ${finalResult}`,
                        `Hasil akhir: ${finalResult}`
                    ],
                    quickTip: `Tips: Kerjakan pembagian dulu, baru penjumlahan. ${dividend} bagi ${divisor} sama dengan ${dividend / divisor}, kemudian ${firstNum} tambah ${dividend / divisor} sama dengan ${finalResult}`
                };
            }
        }

        // Generate soal perkalian
        function generateMultiplicationQuestion() {
            const num1 = Math.floor(Math.random() * 12) + 2; // 2-13
            const num2 = Math.floor(Math.random() * 12) + 2; // 2-13
            const answer = num1 * num2;
            
            return {
                question: `${num1} × ${num2} = ?`,
                answer: answer,
                type: 'multiplication',
                num1: num1,
                num2: num2,
                steps: [
                    `Soal: ${num1} × ${num2}`,
                    `Perkalian berarti penjumlahan berulang`,
                    `${num1} × ${num2} = ${num1} + ${num1} + ... (sebanyak ${num2} kali)`,
                    `Atau gunakan tabel perkalian: ${num1} × ${num2} = ${answer}`
                ],
                quickTip: getMultiplicationTip(num1, num2, answer)
            };
        }

        // Generate soal perkalian 3 angka
        function generateThreeNumberMultiplicationQuestion() {
            const num1 = getSmallRandomNumber();
            const num2 = Math.floor(Math.random() * 8) + 2; // 2-9
            const num3 = Math.floor(Math.random() * 8) + 2; // 2-9
            
            const operations = ['+', '-'];
            const op1 = operations[Math.floor(Math.random() * operations.length)];
            const op2 = '×';
            
            let answer, questionStr, steps;
            
            if (op1 === '+') {
                answer = num1 + (num2 * num3);
                questionStr = `${num1} + ${num2} × ${num3} = ?`;
                steps = [
                    `Soal: ${num1} + ${num2} × ${num3}`,
                    `Aturan: Kerjakan perkalian terlebih dahulu`,
                    `${num2} × ${num3} = ${num2 * num3}`,
                    `${num1} + ${num2 * num3} = ${answer}`,
                    `Hasil akhir: ${answer}`
                ];
            } else {
                // Pastikan hasil tidak negatif
                const multiplyResult = num2 * num3;
                if (num1 >= multiplyResult) {
                    answer = num1 - multiplyResult;
                    questionStr = `${num1} - ${num2} × ${num3} = ?`;
                    steps = [
                        `Soal: ${num1} - ${num2} × ${num3}`,
                        `Aturan: Kerjakan perkalian terlebih dahulu`,
                        `${num2} × ${num3} = ${multiplyResult}`,
                        `${num1} - ${multiplyResult} = ${answer}`,
                        `Hasil akhir: ${answer}`
                    ];
                } else {
                    // Ubah ke penjumlahan jika akan negatif
                    answer = num1 + multiplyResult;
                    questionStr = `${num1} + ${num2} × ${num3} = ?`;
                    steps = [
                        `Soal: ${num1} + ${num2} × ${num3}`,
                        `Aturan: Kerjakan perkalian terlebih dahulu`,
                        `${num2} × ${num3} = ${multiplyResult}`,
                        `${num1} + ${multiplyResult} = ${answer}`,
                        `Hasil akhir: ${answer}`
                    ];
                }
            }
            
            return {
                question: questionStr,
                answer: answer,
                type: 'three_multiplication',
                numbers: [num1, num2, num3],
                operations: [op1, op2],
                steps: steps,
                quickTip: `Tips: Dalam soal campuran, selalu kerjakan perkalian dan pembagian terlebih dahulu, baru penjumlahan dan pengurangan!`
            };
        }

        // Tips cepat untuk perkalian
        function getMultiplicationTip(num1, num2, answer) {
            if (num1 === 5 || num2 === 5) {
                const other = num1 === 5 ? num2 : num1;
                return `Tips: Perkalian dengan 5 mudah! ${other} × 5 = ${other/2} × 10 = ${answer}. Atau ${other} × 5 = (${other} × 10) ÷ 2 = ${other * 10} ÷ 2 = ${answer}`;
            }
            if (num1 === 9 || num2 === 9) {
                const other = num1 === 9 ? num2 : num1;
                return `Tips: Perkalian dengan 9 mudah! ${other} × 9 = ${other} × 10 - ${other} = ${other * 10} - ${other} = ${answer}`;
            }
            if (num1 === 11 || num2 === 11) {
                const other = num1 === 11 ? num2 : num1;
                if (other < 10) {
                    return `Tips: Perkalian dengan 11 untuk angka satu digit mudah! ${other} × 11 = ${other}${other} kemudian disesuaikan = ${answer}`;
                }
            }
            if (num1 === num2) {
                return `Tips: Ini adalah bilangan kuadrat! ${num1}² = ${num1} × ${num1} = ${answer}`;
            }
            return `Tips: Gunakan tabel perkalian atau kalikan dari angka terkecil: ${Math.min(num1, num2)} × ${Math.max(num1, num2)} = ${answer}`;
        }

        // Generate soal penjumlahan/pengurangan
        function generateAddSubQuestion() {
            const operations = ['+', '-'];
            const operation = operations[Math.floor(Math.random() * operations.length)];
            
            let num1, num2, answer, steps, quickTip;
            
            if (operation === '+') {
                num1 = getRandomNumber();
                num2 = getRandomNumber();
                answer = num1 + num2;
                
                const detailedSteps = generateDetailedAdditionSteps(num1, num2, answer);
                steps = [
                    `Soal: ${num1} + ${num2}`,
                    `Penjelasan langkah demi langkah:`,
                    ...detailedSteps
                ];
                
                quickTip = getAdditionTip(num1, num2, answer);
            } else {
                // Untuk pengurangan, pastikan hasil tidak negatif
                num1 = Math.max(getRandomNumber(), getRandomNumber());
                num2 = Math.min(num1, getRandomNumber());
                answer = num1 - num2;
                
                const detailedSteps = generateDetailedSubtractionSteps(num1, num2, answer);
                steps = [
                    `Soal: ${num1} - ${num2}`,
                    `Penjelasan langkah demi langkah:`,
                    ...detailedSteps
                ];
                
                quickTip = getSubtractionTip(num1, num2, answer);
            }
            
            return {
                question: `${num1} ${operation} ${num2} = ?`,
                answer: answer,
                type: operation === '+' ? 'addition' : 'subtraction',
                num1: num1,
                num2: num2,
                steps: steps,
                quickTip: quickTip
            };
        }

        // Generate penjelasan bertahap untuk pengurangan
        function generateDetailedSubtractionSteps(num1, num2, answer) {
            const steps = [];
            
            // Langkah 1: Tampilkan soal asli
            steps.push(`${num1} - ${num2} = ${answer}`);
            
            // Jika kedua angka >= 10, gunakan metode dekomposisi
            if (num1 >= 10 && num2 >= 10) {
                const tens1 = Math.floor(num1 / 10) * 10;
                const ones1 = num1 % 10;
                const tens2 = Math.floor(num2 / 10) * 10;
                const ones2 = num2 % 10;
                
                // Cek apakah perlu meminjam
                if (ones1 < ones2) {
                    // Perlu meminjam
                    const newOnes1 = ones1 + 10;
                    const newTens1 = tens1 - 10;
                    
                    steps.push(`Karena ${ones1} < ${ones2}, pinjam 1 dari puluhan:`);
                    steps.push(`= (${newTens1} - ${tens2}) + (${newOnes1} - ${ones2})`);
                    
                    const tensResult = newTens1 - tens2;
                    const onesResult = newOnes1 - ones2;
                    steps.push(`= ${tensResult} + ${onesResult}`);
                    steps.push(`= ${tensResult + onesResult}`);
                } else {
                    // Tidak perlu meminjam
                    steps.push(`= (${tens1} - ${tens2}) + (${ones1} - ${ones2})`);
                    
                    const tensResult = tens1 - tens2;
                    const onesResult = ones1 - ones2;
                    steps.push(`= ${tensResult} + ${onesResult}`);
                    
                    if (tensResult + onesResult !== answer) {
                        steps.push(`= ${answer}`);
                    }
                }
            } else {
                // Untuk angka kecil, gunakan penjelasan sederhana
                steps.push(`= ${answer}`);
            }
            
            return steps;
        }

        // Tips cepat untuk penjumlahan
        function getAdditionTip(num1, num2, answer) {
            // Jika salah satu angka berakhiran 0
            if (num1 % 10 === 0 || num2 % 10 === 0) {
                return `Tips: Salah satu angka berakhiran 0, jadi mudah dijumlah langsung!`;
            }
            
            // Jika penjumlahan menghasilkan kelipatan 10
            if (answer % 10 === 0) {
                return `Tips: Hasilnya kelipatan 10! Perhatikan digit terakhir ${num1 % 10} + ${num2 % 10} = ${(num1 + num2) % 10}`;
            }
            
            // Teknik "make 10"
            const remainder1 = 10 - (num1 % 10);
            if (num2 >= remainder1 && num1 % 10 !== 0) {
                const newNum2 = num2 - remainder1;
                const roundedNum1 = num1 + remainder1;
                return `Tips: Bulatkan ke 10! ${num1} + ${remainder1} = ${roundedNum1}, lalu ${roundedNum1} + ${newNum2} = ${answer}`;
            }
            
            // Teknik mengelompokkan
            if (num1 >= 10 && num2 >= 10) {
                const tens1 = Math.floor(num1 / 10) * 10;
                const ones1 = num1 % 10;
                const tens2 = Math.floor(num2 / 10) * 10;
                const ones2 = num2 % 10;
                return `Tips: Kelompokkan! (${tens1} + ${tens2}) + (${ones1} + ${ones2}) = ${tens1 + tens2} + ${ones1 + ones2} = ${answer}`;
            }
            
            return `Tips: Hitung dari angka terbesar ke terkecil untuk lebih mudah!`;
        }

        // Tips cepat untuk pengurangan
        function getSubtractionTip(num1, num2, answer) {
            // Jika pengurangan dengan angka berakhiran 0
            if (num2 % 10 === 0) {
                return `Tips: Pengurangan dengan kelipatan 10 mudah! Kurangi puluhan saja: ${num1} - ${num2} = ${answer}`;
            }
            
            // Teknik "subtract to 10"
            if (num1 % 10 < num2 % 10) {
                const borrow = 10;
                const newOnes = (num1 % 10) + borrow - (num2 % 10);
                const newTens = Math.floor(num1 / 10) - 1 - Math.floor(num2 / 10);
                return `Tips: Pinjam dari puluhan! ${num1 % 10} kurang dari ${num2 % 10}, jadi pinjam 10: (${num1 % 10} + 10) - ${num2 % 10} = ${newOnes}, puluhan: ${Math.floor(num1/10)} - 1 - ${Math.floor(num2/10)} = ${newTens}`;
            }
            
            // Teknik mengelompokkan
            if (num1 >= 10 && num2 >= 10) {
                const tens1 = Math.floor(num1 / 10) * 10;
                const ones1 = num1 % 10;
                const tens2 = Math.floor(num2 / 10) * 10;
                const ones2 = num2 % 10;
                return `Tips: Kelompokkan! (${tens1} - ${tens2}) + (${ones1} - ${ones2}) = ${tens1 - tens2} + ${ones1 - ones2} = ${answer}`;
            }
            
            // Teknik menambah ke kedua angka
            const addValue = 10 - (num2 % 10);
            if (addValue < 10 && addValue > 0) {
                return `Tips: Tambah ${addValue} ke kedua angka: (${num1} + ${addValue}) - (${num2} + ${addValue}) = ${num1 + addValue} - ${num2 + addValue} = ${answer}`;
            }
            
            return `Tips: Hitung mundur dari ${num1} sebanyak ${num2} langkah untuk mendapat ${answer}`;
        }

        // Generate penjelasan bertahap untuk penjumlahan
        function generateDetailedAdditionSteps(num1, num2, answer) {
            const steps = [];
            
            // Langkah 1: Tampilkan soal asli
            steps.push(`${num1} + ${num2} = ${answer}`);
            
            // Jika kedua angka >= 10, gunakan metode dekomposisi
            if (num1 >= 10 && num2 >= 10) {
                const tens1 = Math.floor(num1 / 10) * 10;
                const ones1 = num1 % 10;
                const tens2 = Math.floor(num2 / 10) * 10;
                const ones2 = num2 % 10;
                
                // Langkah 2: Pisahkan puluhan dan satuan
                steps.push(`= (${tens1} + ${tens2}) + (${ones1} + ${ones2})`);
                
                // Langkah 3: Hitung puluhan dan satuan
                const tensResult = tens1 + tens2;
                const onesResult = ones1 + ones2;
                steps.push(`= ${tensResult} + ${onesResult}`);
                
                // Langkah 4: Hasil akhir (jika diperlukan)
                if (tensResult + onesResult !== answer) {
                    steps.push(`= ${answer}`);
                }
            } else {
                // Untuk angka kecil, gunakan penjelasan sederhana
                steps.push(`= ${answer}`);
            }
            
            return steps;
        }

        // Generate soal campuran - DIPERBAIKI TOTAL
        function generateMixedQuestion() {
            const operations = ['+', '-', '*'];
            const numCount = Math.floor(Math.random() * 2) + 2; // 2-3 angka
            let numbers = [];
            let ops = [];
            
            // Generate angka pertama
            numbers.push(Math.floor(Math.random() * 50) + 10); // 10-59
            
            // Generate sisa angka dan operasi
            for (let i = 1; i < numCount; i++) {
                const op = operations[Math.floor(Math.random() * operations.length)];
                ops.push(op);
                
                if (op === '*') {
                    // Untuk perkalian, gunakan angka kecil
                    numbers.push(Math.floor(Math.random() * 8) + 2); // 2-9
                } else if (op === '-') {
                    // Untuk pengurangan, gunakan angka yang tidak terlalu besar
                    numbers.push(Math.floor(Math.random() * 30) + 5); // 5-34
                } else {
                    // Untuk penjumlahan
                    numbers.push(Math.floor(Math.random() * 40) + 5); // 5-44
                }
            }
            
            // Pastikan hasil tidak negatif dengan simulasi perhitungan
            let testResult = calculateExpression(numbers, ops);
            let attempts = 0;
            while (testResult < 0 && attempts < 10) {
                // Regenerate jika hasil negatif
                numbers = [];
                ops = [];
                
                numbers.push(Math.floor(Math.random() * 70) + 20); // Angka pertama lebih besar
                
                for (let i = 1; i < numCount; i++) {
                    const op = operations[Math.floor(Math.random() * operations.length)];
                    ops.push(op);
                    
                    if (op === '*') {
                        numbers.push(Math.floor(Math.random() * 6) + 2); // 2-7
                    } else if (op === '-') {
                        numbers.push(Math.floor(Math.random() * 20) + 1); // 1-20
                    } else {
                        numbers.push(Math.floor(Math.random() * 30) + 1); // 1-30
                    }
                }
                
                testResult = calculateExpression(numbers, ops);
                attempts++;
            }
            
            // Jika masih negatif, paksa jadi penjumlahan sederhana
            if (testResult < 0) {
                numbers = [Math.floor(Math.random() * 50) + 10, Math.floor(Math.random() * 30) + 5];
                ops = ['+'];
                testResult = calculateExpression(numbers, ops);
            }
            
            // Buat string soal
            let questionStr = numbers[0].toString();
            for (let i = 0; i < ops.length; i++) {
                const opSymbol = ops[i] === '*' ? '×' : ops[i];
                questionStr += ` ${opSymbol} ${numbers[i + 1]}`;
            }
            
            const answer = testResult;
            
            return {
                question: `${questionStr} = ?`,
                answer: answer,
                type: 'mixed',
                numbers: numbers,
                operations: ops,
                steps: generateMixedSteps(numbers, ops, answer),
                quickTip: `Tips: Untuk soal campuran, kerjakan perkalian (×) dulu, baru penjumlahan (+) dan pengurangan (-) dari kiri ke kanan!`
            };
        }

        // Hitung hasil ekspresi dengan aturan prioritas - DIPERBAIKI TOTAL
        function calculateExpression(numbers, operations) {
            // Pastikan ada input yang valid
            if (!numbers || numbers.length === 0) return 0;
            if (!operations || operations.length === 0) return numbers[0];
            if (numbers.length !== operations.length + 1) {
                console.error('Jumlah angka dan operasi tidak sesuai');
                return numbers[0];
            }
            
            let nums = [...numbers];
            let ops = [...operations];
            
            // Debug log
            console.log('Input nums:', nums);
            console.log('Input ops:', ops);
            
            // Langkah 1: Kerjakan perkalian dan pembagian dulu (dari kiri ke kanan)
            let i = 0;
            while (i < ops.length) {
                if (ops[i] === '*' || ops[i] === '÷') {
                    let result;
                    if (ops[i] === '*') {
                        result = nums[i] * nums[i + 1];
                    } else {
                        result = Math.floor(nums[i] / nums[i + 1]); // Pembagian bilangan bulat
                    }
                    
                    // Ganti dua angka dan satu operasi dengan hasil
                    nums[i] = result;
                    nums.splice(i + 1, 1);
                    ops.splice(i, 1);
                    
                    console.log(`Setelah ${ops[i] === '*' ? 'perkalian' : 'pembagian'}:`, nums, ops);
                    // Jangan increment i, karena kita perlu cek operasi di posisi yang sama lagi
                } else {
                    i++;
                }
            }
            
            // Langkah 2: Kerjakan penjumlahan dan pengurangan dari kiri ke kanan
            let result = nums[0];
            for (let j = 0; j < ops.length; j++) {
                if (ops[j] === '+') {
                    result = result + nums[j + 1];
                } else if (ops[j] === '-') {
                    result = result - nums[j + 1];
                }
                console.log(`Langkah ${j + 1}: ${result}`);
            }
            
            console.log('Hasil akhir:', result);
            return Math.round(result * 100) / 100; // Bulatkan untuk menghindari floating point errors
        }

        // Generate langkah-langkah untuk soal campuran
        function generateMixedSteps(numbers, operations, finalAnswer) {
            let steps = [];
            let nums = [...numbers];
            let ops = [...operations];
            
            // Tampilkan soal asli
            let originalQuestion = nums[0].toString();
            for (let i = 0; i < ops.length; i++) {
                const opSymbol = ops[i] === '*' ? '×' : (ops[i] === '÷' ? '÷' : ops[i]);
                originalQuestion += ` ${opSymbol} ${nums[i + 1]}`;
            }
            steps.push(`Soal: ${originalQuestion}`);
            
            // Jelaskan urutan pengerjaan
            const hasMultiplication = ops.includes('*') || ops.includes('÷');
            if (hasMultiplication) {
                steps.push(`Aturan: Kerjakan perkalian (×) dan pembagian (÷) terlebih dahulu, baru penjumlahan (+) dan pengurangan (-)`);
                
                // Kerjakan perkalian dan pembagian
                for (let i = 0; i < ops.length; i++) {
                    if (ops[i] === '*' || ops[i] === '÷') {
                        let result;
                        let opName;
                        if (ops[i] === '*') {
                            result = nums[i] * nums[i + 1];
                            opName = 'Perkalian';
                            steps.push(`${opName}: ${nums[i]} × ${nums[i + 1]} = ${result}`);
                        } else {
                            result = nums[i] / nums[i + 1];
                            opName = 'Pembagian';
                            steps.push(`${opName}: ${nums[i]} ÷ ${nums[i + 1]} = ${result}`);
                        }
                        
                        nums.splice(i, 2, result);
                        ops.splice(i, 1);
                        
                        // Update string untuk langkah selanjutnya
                        let currentExpression = nums[0].toString();
                        for (let j = 0; j < ops.length; j++) {
                            const opSymbol = ops[j] === '*' ? '×' : (ops[j] === '÷' ? '÷' : ops[j]);
                            currentExpression += ` ${opSymbol} ${nums[j + 1]}`;
                        }
                        steps.push(`Sekarang: ${currentExpression}`);
                        i--;
                    }
                }
            } else {
                steps.push(`Tidak ada perkalian atau pembagian, kerjakan dari kiri ke kanan`);
            }
            
            // Kerjakan sisa operasi
            let result = nums[0];
            for (let i = 0; i < ops.length; i++) {
                const oldResult = result;
                if (ops[i] === '+') {
                    result += nums[i + 1];
                    steps.push(`${oldResult} + ${nums[i + 1]} = ${result}`);
                } else if (ops[i] === '-') {
                    result -= nums[i + 1];
                    steps.push(`${oldResult} - ${nums[i + 1]} = ${result}`);
                }
            }
            
            steps.push(`Hasil akhir: ${finalAnswer}`);
            return steps;
        }

        // Generate soal baru
        function generateQuestion() {
            const questionTypes = ['addition', 'subtraction', 'multiplication', 'division', 'three_multiplication', 'three_division', 'mixed'];
            const weights = [0.15, 0.15, 0.2, 0.15, 0.15, 0.1, 0.1]; // Probabilitas masing-masing jenis soal
            
            let random = Math.random();
            let questionType = questionTypes[0];
            
            for (let i = 0; i < weights.length; i++) {
                if (random < weights[i]) {
                    questionType = questionTypes[i];
                    break;
                }
                random -= weights[i];
            }
            
            switch (questionType) {
                case 'multiplication':
                    return generateMultiplicationQuestion();
                case 'division':
                    return generateDivisionQuestion();
                case 'three_multiplication':
                    return generateThreeNumberMultiplicationQuestion();
                case 'three_division':
                    return generateThreeNumberDivisionQuestion();
                case 'mixed':
                    return generateMixedQuestion();
                default:
                    return generateAddSubQuestion();
            }
        }

        // Tampilkan penjelasan
        function showExplanation() {
            const explanationSection = document.getElementById('explanationSection');
            const explanationContent = document.getElementById('explanationContent');
            const quickTipContent = document.getElementById('quickTipContent');
            
            if (!currentQuestionData) {
                explanationContent.innerHTML = '<p>Belum ada soal untuk dijelaskan.</p>';
                return;
            }
            
            // Generate langkah-langkah
            let stepsHtml = '';
            currentQuestionData.steps.forEach((step, index) => {
                stepsHtml += `
                    <div class="step-by-step">
                        <span class="step-number">${index + 1}</span>
                        ${step}
                    </div>
                `;
            });
            
            explanationContent.innerHTML = stepsHtml;
            quickTipContent.innerHTML = currentQuestionData.quickTip;
            
            explanationSection.classList.add('show');
            
            // Scroll ke penjelasan
            explanationSection.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
            
            // Bacakan penjelasan jika TTS aktif - dengan konversi matematika yang benar
            if (ttsInitialized || !isMobileDevice) {
                setTimeout(() => {
                    // Konversi setiap langkah penjelasan untuk TTS
                    const convertedSteps = currentQuestionData.steps.map(step => convertMathToSpeech(step));
                    
                    // Gunakan konversi khusus untuk tips pembagian
                    let convertedTip;
                    if (currentQuestionData.type === 'division' || currentQuestionData.type === 'three_division') {
                        convertedTip = convertDivisionTipToSpeech(currentQuestionData.quickTip);
                    } else {
                        convertedTip = convertMathToSpeech(currentQuestionData.quickTip);
                    }
                    
                    const explanationText = `Penjelasan soal: ${convertedSteps.join('. ')}. ${convertedTip}`;
                    speak(explanationText);
                }, 500);
            }
        }

        // Tampilkan soal baru
        function showNewQuestion() {
            currentQuestionData = generateQuestion();
            document.getElementById('question').textContent = currentQuestionData.question;
            currentAnswer = currentQuestionData.answer;
            
            // Simpan teks soal untuk TTS (tanpa '= ?')
            currentQuestionText = currentQuestionData.question.replace(' = ?', '');
            
            // Sembunyikan penjelasan
            document.getElementById('explanationSection').classList.remove('show');
            
            // Reset input dan tombol
            const answerInput = document.getElementById('answerInput');
            answerInput.value = '';
            answerInput.focus();
            
            const feedback = document.getElementById('feedback');
            feedback.textContent = '';
            feedback.className = 'feedback';
            
            document.getElementById('nextBtn').disabled = true;
            document.getElementById('checkBtn').disabled = false;
        }

        // Periksa jawaban
        function checkAnswer() {
            const userAnswer = parseInt(document.getElementById('answerInput').value);
            const feedback = document.getElementById('feedback');
            
            if (isNaN(userAnswer)) {
                feedback.textContent = 'Silakan masukkan angka!';
                feedback.className = 'feedback incorrect';
                speak('Masukkan angka yang valid!');
                return;
            }
            
            if (userAnswer === currentAnswer) {
                feedback.textContent = '🎉 Benar! Jawaban Anda tepat!';
                feedback.className = 'feedback correct';
                correctAnswers++;
                document.getElementById('nextBtn').disabled = false;
                speak('Benar! Jawaban Anda tepat!');
            } else {
                feedback.textContent = `❌ Salah! Jawaban yang benar adalah ${currentAnswer}`;
                feedback.className = 'feedback incorrect';
                document.getElementById('nextBtn').disabled = false;
                
                // Konversi angka untuk TTS
                const correctAnswerText = convertMathToSpeech(currentAnswer.toString());
                speak(`Salah! Jawaban yang benar adalah ${correctAnswerText}`);
                
                // Tampilkan penjelasan otomatis jika salah
                setTimeout(() => {
                    showExplanation();
                }, 1000);
            }
            
            document.getElementById('checkBtn').disabled = true;
            updateStats();
        }

        // Lanjut ke soal berikutnya
        function nextQuestion() {
            totalQuestions++;
            showNewQuestion();
            updateStats();
        }

        // Update statistik
        function updateStats() {
            document.getElementById('correctCount').textContent = correctAnswers;
            document.getElementById('totalCount').textContent = totalQuestions;
            const accuracy = totalQuestions > 0 ? Math.round((correctAnswers / totalQuestions) * 100) : 0;
            document.getElementById('accuracy').textContent = accuracy + '%';
        }

        // Event listener untuk Enter key
        document.getElementById('answerInput').addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                if (!document.getElementById('checkBtn').disabled) {
                    checkAnswer();
                } else if (!document.getElementById('nextBtn').disabled) {
                    nextQuestion();
                }
            }
        });

        // Event listener untuk shortcut 'a' (membacakan soal) - hanya untuk desktop
        document.addEventListener('keydown', function(e) {
            if (e.key.toLowerCase() === 'a' && !isMobileDevice && e.target.tagName !== 'INPUT') {
                e.preventDefault();
                speakQuestion();
            }
        });

        // Inisialisasi game
        function initializeGame() {
            // Deteksi perangkat mobile
            detectMobileDevice();
            
            // Pada desktop, langsung inisialisasi TTS
            if (!isMobileDevice) {
                ttsInitialized = true;
            }
            
            // Muat suara
            loadVoices();
            
            // Set event listener untuk memuat suara
            if (speechSynthesis.onvoiceschanged !== undefined) {
                speechSynthesis.onvoiceschanged = loadVoices;
            }
            
            // Coba muat suara beberapa kali jika belum tersedia
            let attempts = 0;
            const maxAttempts = 10;
            const voiceInterval = setInterval(() => {
                attempts++;
                if (voicesLoaded || attempts >= maxAttempts) {
                    clearInterval(voiceInterval);
                    if (!voicesLoaded) {
                        updateVoiceStatus('⚠️ Suara mungkin tidak tersedia di browser ini');
                    } else if (isMobileDevice && !ttsInitialized) {
                        updateVoiceStatus('📱 Tekan "Aktifkan Suara" untuk menggunakan text-to-speech');
                    }
                } else {
                    loadVoices();
                }
            }, 500);
            
            // Mulai game
            startTimer();
            showNewQuestion();
        }

        // Mulai game saat halaman dimuat
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', initializeGame);
        } else {
            initializeGame();
        }
