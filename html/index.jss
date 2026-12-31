<!DOCTYPE html>
<html lang="ja">
<head>
    <meta charset="utf-8">
    <title>menu</title>
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.8/dist/css/bootstrap.min.css" rel="stylesheet" integrity="sha384-sRIl4kxILFvY47J16cr9ZwB07vP4J8+LH7qKQnuqkuIAvNWLzeN8tE5YBujZqJLB" crossorigin="anonymous">
    <script src="https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js"></script>
    <link rel="stylesheet" type="text/css" href="index.css">
</head>
<body>
    <!-- 1.ナビゲーションバーの設定 -->
    <nav class="navbar navbar-expand-lg navbar-dark bg-dark sticky-top">
        <div class="container-fluid">
            <a class="navbar-brand" href="/" target="_top">Lutino</a>
            <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarSupportedContent" aria-controls="navbarSupportedContent" aria-expanded="false" aria-label="Toggle navigation">
                <span class="navbar-toggler-icon"></span>
            </button>
            <div class="collapse navbar-collapse flex-grow-1 text-end" id="navbarSupportedContent">
                <ul class="navbar-nav ms-auto flex-nowrap">
                    <li><a href="/" class="nav-link m-2 menu-item" target="_top">Home</a></li>
                </ul>
            </div>
        </div>
    </nav>
    <div class="container">
        <div class="text-center">
            <img src="images/lutino.png" width="304" height="79"/>
        </div>
    </div>
    <div class="container d-flex align-items-center justify-content-center">
        <table><tbody id="menuRows"></tbody></table>
    </div>
    <p id="menuError" class="text-center" role="alert" hidden>メニューの読み込みに失敗しました。</p>
    <div>
        <div class="text-end"><img src="images/birdland_logo.png"/> </div>
    </div>
    <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.8/dist/js/bootstrap.bundle.min.js" integrity="sha384-FKyoEForCGlyvwx9Hj09JcYn3nv7wiPVlz7YYwJrWVcXK/BmnVDxM+D2scQbITxI" crossorigin="anonymous"></script>
    <script>
        function safeUrl(value, image) {
            if (!value || !value.trim()) return "";
            try {
                const url = new URL(value, window.location.href);
                const allowed = image ? ["http:", "https:"] : ["http:", "https:", "mailto:", "tel:"];
                return allowed.includes(url.protocol) ? url.href : "";
            } catch (error) {
                return "";
            }
        }

        function createImage(markup) {
            const template = document.createElement("template");
            template.innerHTML = markup;
            const source = template.content.querySelector("img");
            if (source) {
                const image = document.createElement("img");
                const src = safeUrl(source.getAttribute("src") || "", true);
                if (!src) return null;
                image.src = src;
                ["width", "height", "border", "alt", "title", "data-bs-toggle", "data-bs-placement"].forEach(function (name) {
                    if (source.hasAttribute(name)) image.setAttribute(name, source.getAttribute(name));
                });
                return image;
            }
            if (template.content.querySelector("#qrcodeCanvas1")) {
                const qr = document.createElement("div");
                qr.id = "qrcodeCanvas1";
                return qr;
            }
            return null;
        }

        function setup() {
            fetch("/data/setup.json")
                .then(function (response) {
                    if (!response.ok) throw new Error("Menu configuration request failed");
                    return response.json();
                })
                .then(function (entries) {
                    const repl = "<?print (getLocalAddress() + ':' + getLocalPort());?>";
                    if (!Array.isArray(entries)) throw new Error("Invalid menu configuration");
                    const rows = document.getElementById("menuRows");
                    let icons = document.createElement("tr");
                    let titles = document.createElement("tr");
                    let line = 0;
                    function appendRow() {
                        if (icons.childNodes.length) {
                            icons.id = "icons" + line;
                            titles.id = "icons" + line + "e";
                            rows.appendChild(icons);
                            rows.appendChild(titles);
                            line++;
                            icons = document.createElement("tr");
                            titles = document.createElement("tr");
                        }
                    }
                    entries.forEach(function (entry) {
                        if (!entry || typeof entry.url !== "string") throw new Error("Invalid menu entry");
                        if (!entry.url) {
                            appendRow();
                            return;
                        }
                        const iconCell = document.createElement("td");
                        const link = document.createElement("a");
                        const href = safeUrl(entry.url.replace(/%LOCALADDRESS%/g, repl), false);
                        if (href) link.href = href;
                        const image = createImage(typeof entry.image === "string" ? entry.image : "");
                        if (image) link.appendChild(image);
                        iconCell.appendChild(link);
                        icons.appendChild(iconCell);

                        const title = document.createElement("td");
                        title.className = "title-cell";
                        title.textContent = typeof entry.title === "string" ? entry.title : "";
                        titles.appendChild(title);
                    });
                    appendRow();
                    const qr = document.getElementById("qrcodeCanvas1");
                    if (qr && typeof QRCode !== "undefined") {
                        new QRCode(qr, { width: 96, height: 96, text: "http://<?print (getLocalAddress()+':'+getLocalPort()+'/');?>" });
                    }
                })
                .catch(function (error) {
                    console.error(error);
                    document.getElementById("menuError").hidden = false;
                });
        }
        setup();
    </script>
</body>
</html>
