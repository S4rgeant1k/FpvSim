try {
                                var _l = localStorage.getItem("ssLang") || ((navigator.language || "en").slice(0, 2));
                                if (_l !== "de")
                                    document.getElementById("mStart").textContent = _l === "zh" ? "加载中…" : "Loading…";
                            } catch (e) {}
