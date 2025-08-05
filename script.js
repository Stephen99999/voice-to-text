
        function startRecognition() {
            const recognition = new (window.SpeechRecognition || window.webkitSpeechRecognition)();
            recognition.lang = 'en-US'; // Set the language
            recognition.interimResults = false; // Set to false to only capture final results

            let timeout; // Variable to store the timeout reference

            // Initialize VAD
            const vad = new VAD({
                noiseCaptureDuration: 1000,  // Duration to capture background noise
                minNoiseLevel: 0.2,           // Minimum noise level for voice detection
                onVoiceStart: () => {
                    console.log("Voice detected!");
                    document.getElementById('alert').textContent = "Voice detected, starting recognition...";
                    recognition.start(); // Start recognition when voice is detected
                    resetTimer(); // Start the timer
                },
                onVoiceStop: () => {
                    console.log("Voice stopped.");
                    recognition.stop(); // Stop recognition when voice stops
                },
            });

            // Function to reset the timer
            function resetTimer() {
                clearTimeout(timeout); // Clear the previous timeout
                timeout = setTimeout(() => {
                    recognition.stop(); // Stop recognition if no input for 9 seconds
                    console.log('No input for 9 seconds, stopping recognition...');
                }, 9000); // 9 seconds timeout
            }

            // Event handler for when speech is recognized
            recognition.onresult = (event) => {
                const transcript = event.results[0][0].transcript;
                document.getElementById('result').textContent += transcript + ' ';
                resetTimer(); // Reset the timer each time we get a result
            };

            // Error handling
            recognition.onerror = (event) => {
                console.error('Speech recognition error:', event.error);
            };

            // Event handler for when recognition service stops
            recognition.onend = () => {
                console.log('Speech recognition service disconnected');
                document.getElementById('alert').textContent = "";
                clearTimeout(timeout); // Clear timeout when service stops
            };

            // Start capturing audio from the microphone
            navigator.mediaDevices.getUserMedia({ audio: true })
                .then(stream => {
                    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
                    const input = audioContext.createMediaStreamSource(stream);
                    const processor = audioContext.createScriptProcessor(1024, 1, 1);
                    input.connect(processor);
                    processor.connect(audioContext.destination);
                    
                    // Process audio in chunks
                    processor.onaudioprocess = function(e) {
                        const audioData = e.inputBuffer.getChannelData(0); // Get audio data
                        vad.process(audioData); // Process audio data for VAD
                    };
                })
                .catch(err => {
                    console.error('Error accessing microphone:', err);
                });
        }

        function message(){
            document.getElementById('alert').textContent = "The system is listening";
        }

        function clear(){
            document.getElementById('result').textContent = "";
        }

        let speech = document.getElementById("speech");
        let text = document.getElementById("clear");
        text.addEventListener('click', clear);
        speech.addEventListener("click", message);
        speech.addEventListener("click", startRecognition);
    