<?
url = _GET.url;
isPlaylist = false;
if( url !== undefined && extractFileExt(url).toLowerCase() == "m3u" ){
  isPlaylist = true;
}
if( url !== undefined && !isPlaylist ){
  var name = eval(JSON.mp3id3tag(_SERVER.DOCUMENT_ROOT+url));
}
?>
<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <? if( isPlaylist ){ print("<meta name=\"referrer\" content=\"no-referrer\">"); } ?>
    <title>music play<? if( url !== undefined && !isPlaylist ){ print(name.title); } ?></title>
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.8/dist/css/bootstrap.min.css" rel="stylesheet" integrity="sha384-sRIl4kxILFvY47J16cr9ZwB07vP4J8+LH7qKQnuqkuIAvNWLzeN8tE5YBujZqJLB" crossorigin="anonymous">
    <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.8/dist/js/bootstrap.bundle.min.js" integrity="sha384-FKyoEForCGlyvwx9Hj09JcYn3nv7wiPVlz7YYwJrWVcXK/BmnVDxM+D2scQbITxI" crossorigin="anonymous"></script>
    <script type="text/javascript">
        <!--
        var root = "<? print( root ); ?>";
        // -->
    </script>
</head>
<body>
    <div class="container">
        <button class="btn btn-primary" type="button" onClick="(window.history.length>1)?history.back():window.close();">戻る</button><br>
        <?
        //UserAgentCheck
        ua      = _SERVER.HTTP_USER_AGENT;
        ios     = ((ua.indexOf("iPhone")>0) || (ua.indexOf("iPod")>0) );
        android = (ua.indexOf("Android")>0);

        //set target movie url
        if( isPlaylist ){
            print("<div id=\"playlist\" data-url=\""+htmlspecialchars(url)+"\">");
            print("<label for=\"station\">曲・放送局</label>");
            print("<select id=\"station\" class=\"form-select\" disabled></select>");
            print("<audio id=\"player\" controls preload=\"none\" style=\"width:100%\"></audio>");
            print("<p id=\"status\" role=\"status\" aria-live=\"polite\">プレイリストを読み込み中です。</p>");
            print("<button id=\"retry\" type=\"button\" class=\"btn btn-secondary\" hidden>再接続</button>");
            print("<p><a id=\"playlist-folder\" href=\"./?\">フォルダーに戻る</a></p>");
            print("</div>");
        }else if( url !== undefined ){
            print("TITLE  :"+name.title+"<br>\n");
            print("ALBUM  :"+name.album+"<br>\n");
            print("ARTIST :"+name.artist+"<br>\n");
            //DIVセンタリング
            print( "<div style=\"margin:0 auto 0 auto;\">\n" );
            print( "<audio src=\""+url+"\" preload=\"auto\" controls autoplay=\"true\">you need audio tag enabled browser.</audio>\n");
            print( "</div>" );
        }
        ?>
    </div>
    <script>
        (function () {
            const playlist = document.getElementById("playlist");
            if (!playlist) return;

            const station = document.getElementById("station");
            const player = document.getElementById("player");
            const status = document.getElementById("status");
            const retry = document.getElementById("retry");

            function connect() {
                const selectedUrl = station.value;
                if (!selectedUrl) return;
                player.src = selectedUrl;
                retry.hidden = true;
                status.textContent = "接続中です…";
                player.play().catch(function (error) {
                    if (station.value === selectedUrl && error.name !== "AbortError" && !player.error) {
                        status.textContent = "再生ボタンを押してください。";
                    }
                });
            }

            station.addEventListener("change", connect);
            retry.addEventListener("click", connect);
            player.addEventListener("playing", function () {
                status.textContent = "再生中: " + station.options[station.selectedIndex].text;
            });
            player.addEventListener("pause", function () {
                if (player.paused && !player.ended && !player.error) status.textContent = "一時停止中です。";
            });
            player.addEventListener("ended", function () {
                if (station.selectedIndex + 1 < station.options.length) {
                    station.selectedIndex++;
                    connect();
                } else {
                    status.textContent = "再生が終了しました。";
                }
            });
            player.addEventListener("error", function () {
                status.textContent = "再生できません。時間をおいて再度お試しください。";
                retry.hidden = false;
            });

            async function loadPlaylist() {
                const action = new URLSearchParams(window.location.search).get("action");
                const playlistPath = action === "audio.jss"
                    ? window.location.pathname
                    : playlist.dataset.url.split("/").map(encodeURIComponent).join("/");
                const playlistUrl = new URL(playlistPath, window.location.href);
                if (playlistUrl.origin !== window.location.origin) throw new Error("invalid playlist URL");
                document.getElementById("playlist-folder").href = new URL("./?", playlistUrl).href;
                const response = await fetch(playlistUrl.href, { cache: "no-store" });
                if (!response.ok) throw new Error("playlist unavailable");
                const lines = (await response.text()).replace(/^\uFEFF/, "").split(/\r\n|\n|\r/);
                let title = "";
                for (const rawLine of lines) {
                    const line = rawLine.trim();
                    if (!line) continue;
                    if (line.startsWith("#EXT-X-")) throw new Error("HLS is not supported");
                    if (line.startsWith("#EXTINF:")) {
                        const comma = line.indexOf(",");
                        title = comma < 0 ? "" : line.slice(comma + 1).trim();
                        continue;
                    }
                    if (line.startsWith("#")) continue;
                    let mediaUrl;
                    try {
                        mediaUrl = new URL(line, playlistUrl);
                    } catch (_) {
                        title = "";
                        continue;
                    }
                    if (mediaUrl.protocol === "http:" || mediaUrl.protocol === "https:") {
                        const option = document.createElement("option");
                        option.value = mediaUrl.href;
                        option.textContent = title || line;
                        station.appendChild(option);
                    }
                    title = "";
                }
                if (!station.options.length) throw new Error("empty playlist");
                station.disabled = false;
                player.src = station.value;
                status.textContent = "再生ボタンを押してください。";
            }

            loadPlaylist().catch(function () {
                station.replaceChildren();
                station.disabled = true;
                status.textContent = "プレイリストを読み込めません。有効な M3U ファイルを確認してください。";
            });
        })();
    </script>
</body>
</html>
