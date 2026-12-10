try {
                                var _q = /[?&]lang=(de|en|zh|ru)\b/.exec(location.search);
                                if (_q) { try { localStorage.setItem("ssLang", _q[1]); } catch (e) {} }
                                var _l = localStorage.getItem("ssLang") || ((navigator.language || "en").slice(0, 2));
                                if (_l !== "de")
                                    document.getElementById("mStart").textContent = _l === "zh" ? "加载中…" : _l === "ru" ? "Загрузка…" : "Loading…";
                            } catch (e) {}
