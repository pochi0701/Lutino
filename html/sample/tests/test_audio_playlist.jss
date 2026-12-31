<!DOCTYPE html>
<html lang="ja">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>M3U プレーヤーテスト</title>
    <link rel="stylesheet" href="/sample/tests/test-results.css">
</head>
<body>
<main class="test-page">
    <h1>M3U プレーヤーテスト</h1>
    <section class="test-results" id="results"></section>
    <p id="summary">実行中...</p>
</main>
<script>
    (async function () {
        const results = document.getElementById("results");
        let total = 0;
        let passed = 0;

        function test(label, ok) {
            total++;
            if (ok) passed++;
            const row = document.createElement("div");
            row.className = "test-result";
            const name = document.createElement("span");
            name.className = "test-name";
            name.textContent = label;
            const result = document.createElement("span");
            result.className = "test-status " + (ok ? "status-pass" : "status-fail");
            result.textContent = ok ? "PASS" : "FAIL";
            row.append(name, result);
            results.appendChild(row);
        }

        async function openPlaylist(filename) {
            const frame = document.createElement("iframe");
            frame.hidden = true;
            frame.src = "/sample/tests/" + filename + "?action=audio.jss";
            document.body.appendChild(frame);
            for (let i = 0; i < 200; i++) {
                const doc = frame.contentDocument;
                if (frame.contentWindow.location.pathname.endsWith("/" + filename) && doc) {
                    const status = doc.getElementById("status");
                    if (status && status.textContent !== "プレイリストを読み込み中です。") return frame;
                }
                await new Promise(resolve => setTimeout(resolve, 50));
            }
            frame.remove();
            throw new Error(filename + " の読み込みがタイムアウトしました。");
        }

        try {
            const response = await fetch("/sample/tests/test_audio_playlist.m3u");
            test("M3U を通常のテキストとして取得", response.ok &&
                response.headers.get("content-type").startsWith("text/plain") &&
                (await response.text()).includes("#EXTM3U"));

            const frame = await openPlaylist("test_audio_playlist.m3u");
            const doc = frame.contentDocument;
            const options = doc.getElementById("station").options;
            test("無効な URL を除外", options.length === 4);
            test("UTF-8 の曲名と相対パス", options.length > 0 &&
                options[0].textContent === "ローカル曲" &&
                options[0].value.endsWith("/sample/multimedia/musicPlayer/mailmonster.mp3"));
            test("プロキシ URL", options.length > 1 &&
                options[1].value.includes("/-.-https://example.invalid/stream.aac"));
            test("曲名をテキストとして表示", options.length > 2 &&
                options[2].textContent === "<img src=x onerror=alert(1)>" &&
                !doc.getElementById("station").querySelector("img"));
            const station = doc.getElementById("station");
            const player = doc.getElementById("player");
            station.selectedIndex = 3;
            station.dispatchEvent(new Event("change"));
            player.load();
            for (let i = 0; i < 100 && doc.getElementById("retry").hidden; i++) {
                await new Promise(resolve => setTimeout(resolve, 50));
            }
            test("音声エラー時に再接続を表示", !!player.error && !doc.getElementById("retry").hidden);
            doc.getElementById("retry").click();
            test("再接続操作", doc.getElementById("retry").hidden);
            frame.remove();

            for (const filename of ["test_audio_playlist_empty.m3u", "test_audio_playlist_missing.m3u"]) {
                const errorFrame = await openPlaylist(filename);
                const errorDoc = errorFrame.contentDocument;
                test(filename + " のエラー表示", errorDoc.getElementById("station").disabled &&
                    errorDoc.getElementById("status").textContent.includes("読み込めません"));
                errorFrame.remove();
            }
        } catch (error) {
            test(error.message, false);
        }
        document.getElementById("summary").textContent = passed + " / " + total + " PASS";
    })();
</script>
</body>
</html>
