try {
                if (navigator.maxTouchPoints > 0 || matchMedia("(pointer:coarse)").matches)
                    document.documentElement.classList.add("tch");
            } catch (e) {}
