        const state = {
            padding: 64,
            bg: 'linear-gradient(135deg, #6366f1 0%, #a855f7 100%)',
            ratio: 'auto',
            showLines: true,
            isDark: true,
            zoom: 1,
            format: 'png',
            language: 'auto',
            font: "'JetBrains Mono', monospace"
        };

        const presets = {
            cyberpunk: {
                bg: 'linear-gradient(135deg, #ff00cc 0%, #3333ff 100%)',
                isDark: true,
                font: "'Fira Code', monospace"
            },
            minimalist: {
                bg: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)',
                isDark: false,
                font: "'JetBrains Mono', monospace"
            },
            midnight: {
                bg: 'linear-gradient(135deg, #232526 0%, #414345 100%)',
                isDark: true,
                font: "'JetBrains Mono', monospace"
            },
            crimson: {
                bg: 'linear-gradient(135deg, #870000 0%, #190a05 100%)',
                isDark: true,
                font: "'Roboto Mono', monospace"
            },
            lush: {
                bg: 'linear-gradient(135deg, #11998e 0%, #38ef7d 100%)',
                isDark: true,
                font: "'Space Mono', monospace"
            },
            pro: {
                bg: 'linear-gradient(135deg, #6366f1 0%, #a855f7 100%)',
                isDark: true,
                font: "'JetBrains Mono', monospace"
            }
        };

        const extMap = {
            'javascript': 'js',
            'python': 'py',
            'cpp': 'cpp',
            'css': 'css',
            'html': 'html',
            'java': 'java',
            'csharp': 'cs',
            'typescript': 'ts',
            'auto': 'txt'
        };

        const backgrounds = [
            'linear-gradient(135deg, #6366f1 0%, #a855f7 100%)',
            'linear-gradient(45deg, #f43f5e 0%, #fb923c 100%)',
            'linear-gradient(135deg, #0ea5e9 0%, #22c55e 100%)',
            'radial-gradient(circle at top left, #334155, #0f172a)',
            'linear-gradient(to bottom, #111827, #000000)'
        ];

        // --- DOM Elements ---
        const ui = {
            input: document.getElementById('code-input'),
            output: document.getElementById('code-output'),
            gutter: document.getElementById('line-gutter'),
            capture: document.getElementById('capture-zone'),
            mockup: document.getElementById('mockup'),
            padRange: document.getElementById('pad-range'),
            padVal: document.getElementById('pad-val'),
            zoomLabel: document.getElementById('zoom-label'),
            viewport: document.getElementById('viewport'),
            winTitle: document.getElementById('win-title'),
            langSelect: document.getElementById('lang-select'),
            fontSelect: document.getElementById('font-select'),
            hljsTheme: document.getElementById('hljs-theme'),
            mainBtn: document.getElementById('main-export-btn')
        };

        // --- Core Functions ---
        function updatePreview() {
            if (!ui.input || !ui.output) return;
            const rawCode = ui.input.value || "";
            
            // Syntax Highlighting
            ui.output.textContent = rawCode;
            ui.output.className = state.language !== 'auto' ? `hljs language-${state.language}` : `hljs`;
            
            if (window.hljs) {
                try {
                    hljs.highlightElement(ui.output);
                } catch (e) {
                    console.warn("Highlight error:", e);
                }
            }

            // Font Application
            ui.mockup.style.fontFamily = state.font;

            // Line Numbers
            if (state.showLines) {
                const lines = rawCode.split('\n');
                ui.gutter.innerHTML = lines.map((_, i) => i + 1).join('<br>');
                ui.gutter.style.display = 'block';
            } else {
                ui.gutter.style.display = 'none';
            }

            // Styling
            ui.capture.style.padding = `${state.padding}px`;
            ui.capture.style.background = state.bg;
            ui.capture.className = `canvas-container r-${state.ratio}`;
            
            ui.mockup.style.background = state.isDark ? '#111111' : '#ffffff';
            ui.mockup.style.color = state.isDark ? '#ffffff' : '#000000';
            
            // Theme Update
            if (ui.hljsTheme) {
                ui.hljsTheme.href = state.isDark 
                    ? 'https://cdnjs.cloudflare.com/ajax/libs/highlight.js/11.9.0/styles/atom-one-dark.min.css'
                    : 'https://cdnjs.cloudflare.com/ajax/libs/highlight.js/11.9.0/styles/atom-one-light.min.css';
            }

            ui.viewport.style.transform = `scale(${state.zoom})`;
            ui.zoomLabel.innerText = `${Math.round(state.zoom * 100)}%`;
        }

        function applyPreset(presetName, btn) {
            const preset = presets[presetName];
            if (!preset) return;

            state.bg = preset.bg;
            state.isDark = preset.isDark;
            state.font = preset.font;

            // Update UI Sidebar controls to match preset
            ui.fontSelect.value = preset.font;
            document.getElementById('toggle-theme').classList.toggle('active', state.isDark);
            
            // Active button state for presets
            document.querySelectorAll('.btn-preset').forEach(b => b.classList.remove('active'));
            if (btn) btn.classList.add('active');

            // Find and activate the matching swatch if it exists
            document.querySelectorAll('.swatch').forEach(s => {
                s.classList.toggle('active', s.style.background.includes(preset.bg));
            });

            updatePreview();
        }

        function autoFixCode() {
            const raw = ui.input.value;
            if (!raw.trim()) return;

            let fixed = raw
                .split('\n')
                .map(line => line.trimEnd())
                .join('\n')
                .replace(/\n{3,}/g, '\n\n')
                .trim();

            let indentLevel = 0;
            const lines = fixed.split('\n');
            const result = [];
            
            lines.forEach(line => {
                let currentLine = line.trim();
                if (currentLine.startsWith('}') || currentLine.startsWith(']')) indentLevel = Math.max(0, indentLevel - 1);
                result.push('  '.repeat(indentLevel) + currentLine);
                if (currentLine.endsWith('{') || currentLine.endsWith('[')) indentLevel++;
            });

            ui.input.value = result.join('\n');
            updatePreview();
            
            const toast = document.getElementById('toast');
            const oldText = toast.innerText;
            toast.innerText = "Layout Optimized!";
            toast.style.background = "#3b82f6";
            showToast();
            setTimeout(() => { 
                toast.innerText = oldText; 
                toast.style.background = "#10b981"; 
            }, 2000);
        }

        function setRatio(r, btn) {
            state.ratio = r;
            document.querySelectorAll('.btn-ratio').forEach(b => b.classList.remove('active'));
            if (btn) btn.classList.add('active');
            updatePreview();
        }

        function toggleOption(opt) {
            if (opt === 'lines') {
                state.showLines = !state.showLines;
                document.getElementById('toggle-lines').classList.toggle('active', state.showLines);
            } else {
                state.isDark = !state.isDark;
                document.getElementById('toggle-theme').classList.toggle('active', state.isDark);
            }
            updatePreview();
        }

        function adjustZoom(val) {
            state.zoom = Math.max(0.2, Math.min(2, state.zoom + val));
            updatePreview();
        }

        function setFormat(f, btn) {
            state.format = f;
            document.querySelectorAll('.fmt-btn').forEach(b => b.classList.remove('active'));
            if (btn) btn.classList.add('active');
        }

        async function copyToClipboard() {
            try {
                const prevZoom = state.zoom;
                state.zoom = 1;
                updatePreview();

                const canvas = await html2canvas(ui.capture, { scale: 2, backgroundColor: null, logging: false });
                canvas.toBlob(async blob => {
                    try {
                        const item = new ClipboardItem({ "image/png": blob });
                        await navigator.clipboard.write([item]);
                        showToast();
                    } catch (e) {
                        console.error(e);
                    }
                });

                state.zoom = prevZoom;
                updatePreview();
            } catch (err) {
                console.error("Clipboard Error:", err);
            }
        }

        function showToast() {
            const t = document.getElementById('toast');
            t.classList.add('show');
            setTimeout(() => t.classList.remove('show'), 2000);
        }

        async function exportImage(e) {
            if (!e || !e.currentTarget) return;
            const btn = e.currentTarget;
            const originalText = btn.innerHTML;
            btn.disabled = true;
            btn.innerHTML = `<i data-lucide="loader-2" class="spinning"></i> Rendering...`;
            if (window.lucide) lucide.createIcons();

            const prevZoom = state.zoom;
            state.zoom = 1;
            updatePreview();

            try {
                const canvas = await html2canvas(ui.capture, { 
                    scale: 2, 
                    backgroundColor: null,
                    logging: false,
                    useCORS: true 
                });
                
                const link = document.createElement('a');
                link.download = `codesnap-${Date.now()}.${state.format}`;
                link.href = canvas.toDataURL(`image/${state.format === 'png' ? 'png' : 'jpeg'}`, 0.9);
                link.click();
            } catch (err) {
                console.error("Export Error:", err);
            } finally {
                state.zoom = prevZoom;
                updatePreview();
                btn.disabled = false;
                btn.innerHTML = originalText;
                if (window.lucide) lucide.createIcons();
            }
        }

        // --- Init ---
        function init() {
            if (window.lucide) lucide.createIcons();
            
            const bgContainer = document.getElementById('bg-list');
            backgrounds.forEach((bg, i) => {
                const div = document.createElement('div');
                div.className = `swatch ${i === 0 ? 'active' : ''}`;
                div.style.background = bg;
                div.onclick = () => {
                    state.bg = bg;
                    document.querySelectorAll('.swatch').forEach(s => s.classList.remove('active'));
                    div.classList.add('active');
                    // Remove preset active state if custom background selected
                    document.querySelectorAll('.btn-preset').forEach(b => b.classList.remove('active'));
                    updatePreview();
                };
                bgContainer.appendChild(div);
            });

            ui.input.addEventListener('input', updatePreview);
            
            ui.langSelect.addEventListener('change', (e) => { 
                state.language = e.target.value;
                const ext = extMap[state.language] || 'txt';
                const currentName = ui.winTitle.value.split('.')[0] || 'snippet';
                ui.winTitle.value = `${currentName}.${ext}`;
                updatePreview(); 
            });

            ui.fontSelect.addEventListener('change', (e) => { 
                state.font = e.target.value; 
                document.querySelectorAll('.btn-preset').forEach(b => b.classList.remove('active'));
                updatePreview(); 
            });

            ui.padRange.addEventListener('input', (e) => {
                state.padding = e.target.value;
                ui.padVal.innerText = `${state.padding}px`;
                updatePreview();
            });

            setTimeout(updatePreview, 100);
        }

        window.onload = init;