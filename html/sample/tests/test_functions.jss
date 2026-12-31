<!DOCTYPE html>
<html lang="ja">
<head>
    <meta charset="utf-8">
    <title>TinyJS 関数テスト</title>
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <link rel="stylesheet" href="/sample/tests/test-results.css">
</head>
<body>
<main class="test-page">
    <h1>TinyJS 関数テスト</h1>
    <section class="test-results">
<?
var total = 0;
var pass = 0;

function t(label, ok) {
    total++;
    print("<div class='test-result'><span class='test-name'>" + label + "</span><span class='test-status " + (ok ? "status-pass" : "status-fail") + "'>" + (ok ? "PASS" : "FAIL") + "</span></div>\n");
    if (ok) pass++;
}

// Nested ternaries in unselected branches must be parsed without execution.
var ternarySideEffect = 0;
var ternaryValue = 7;
t("ternary skipped false branch", (true ? 1 : (1 ? (ternarySideEffect = 1) : 3)) == 1 && ternarySideEffect == 0);
t("ternary skipped true branch", (false ? (ternaryValue ? 2 : (ternarySideEffect = 1)) : 4) == 4 && ternarySideEffect == 0);
t("ternary nested branches", (true ? (false ? 1 : 2) : (3 ? 4 : 5)) == 2 && (false ? (1 ? 2 : 3) : (true ? 4 : 5)) == 4);

// Basic globals / utility
t("charToInt", charToInt("A") == 65);
t("utf8Length ASCII", utf8Length("hello") == 5);
t("utf8Length Japanese", utf8Length("日本語") == 3);
t("utf8Length empty", utf8Length("") == 0);
t("Integer.parseInt", Integer.parseInt("123") == 123);
t("Integer.valueOf", Integer.valueOf("A") == 65);
t("encodeURI", encodeURI("a b") == "a%20b");
t("encodeURI Japanese path", encodeURI("/糸満ONP13_A2_24091205004.jpg") == "/%E7%B3%B8%E6%BA%80ONP13_A2_24091205004.jpg");
t("encodeURI Japanese second filename", encodeURI("/饒波上24021722002.jpg") == "/%E9%A5%92%E6%B3%A2%E4%B8%8A24021722002.jpg");
t("btoa/atob", atob(btoa("hello")) == "hello");
t("btoa known values", btoa("f") == "Zg==" && btoa("fo") == "Zm8=" && btoa("foo") == "Zm9v");
t("atob padding", atob("Zg==") == "f" && atob("Zm8=") == "fo" && atob("Zm9v") == "foo");
//t("atob unpadded and whitespace", atob(" YW Jj\nZA ") == "abcd" && atob("Zg") == "f");
var binary = atob("QQBCAP8=");
t("atob binary", binary.length == 5 && binary.charCodeAt(0) == 65 && binary.charCodeAt(1) == 0 && binary.charCodeAt(2) == 66 && binary.charCodeAt(3) == 0 && btoa(binary) == "QQBCAP8=");
// Keep comparison checks independent of Base64 decoding.
var binaryValue = 'A\x00B\x00\xff';
var sameBinary = 'A\x00B\x00\xff';
var changedBinary = 'A\x00C\x00\xff';
var shorterBinary = 'A\x00B';
t("binary equality", binaryValue.length == 5 && binaryValue.charCodeAt(1) == 0 && binaryValue == sameBinary && !(binaryValue != sameBinary));
t("binary difference after NUL", !(binaryValue == changedBinary) && binaryValue != changedBinary);
t("binary different lengths", !(binaryValue == shorterBinary) && binaryValue != shorterBinary);
t("binary empty", '' == "" && !('' != "") && binaryValue != "");
t("dirname", dirname("/a/b/c.txt") == "/a/b");
t("basename", basename("/a/b/c.txt") == "c.txt");
t("isNaN", isNaN(Math.sqrt(-1)) == 1);
t("isFinite", isFinite(123.5) == 1);

// String methods
var s = "Hello, World!";
t("String temporary length", "hello".length == 5);
t("String temporary method chain", "hello".substring(1, 4).indexOf("l") == 1);
t("String.indexOf", s.indexOf("World") == 7);
t("String.substring", s.substring(0, 5) == "Hello");
t("String.substr", s.substr(7, 5) == "World");
t("String.startsWith", s.startsWith("Hello") == 1);
t("String.endsWith", s.endsWith("!") == 1);
t("String.charAt", s.charAt(1) == "e");
t("String.charCodeAt", s.charCodeAt(1) == 101);
var utf8ByteString = "堀";
t("String.charCodeAt UTF-8 bytes are unsigned", utf8ByteString.charCodeAt(0) == 0xE5 && utf8ByteString.charCodeAt(1) == 0xA0 && utf8ByteString.charCodeAt(2) == 0x80);
t("String.fromCharCode", String.fromCharCode(65) == "A");
t("String.split+Array.join", s.split(",").join("|") == "Hello| World!");
t("String.replace", s.replace("World", "TinyJS") == "Hello, TinyJS!");
var sReplaceAll = "a-b-c";
var sCase = "AbC";
var sTrim = "  hi  ";
var sLTrim = "  hi";
var sRTrim = "hi  ";
var sSlash = "a\"b";
t("String.replaceAll", sReplaceAll.replaceAll("-", "_") == "a_b_c");
t("String.replaceAll literal", "a-b-c".replaceAll("-", "_") == "a_b_c");
t("String.toLowerCase", sCase.toLowerCase() == "abc");
t("String.toUpperCase", sCase.toUpperCase() == "ABC");
t("String.trim", sTrim.trim() == "hi");
t("String.ltrim", sLTrim.ltrim() == "hi");
t("String.rtrim", sRTrim.rtrim() == "hi");
t("String.addSlashes", sSlash.addSlashes() == "a\\\"b");

// Regex helpers
t("match hit", match("/hello/", "hello world") == 1);
t("match miss", match("/goodbye/", "hello world") == 0);
t("match ignoreCase", match("/HELLO/i", "hello world") == 1);
t("replace single", replace("hello world", "/world/", "tiny") == "hello tiny");
t("replace array", replace("hello world", ["/hello/", "/world/"], ["hi", "earth"]) == "hi earth");

// Array methods
var a = [1,2,3];
t("Array.contains", a.contains(2) == 1);
t("Array.indexOf", a.indexOf(3) == 2);
a.push(4);
t("Array.push", a.join(",") == "1,2,3,4");
var p = a.pop();
t("Array.pop", p == 4 && a.join(",") == "1,2,3");
a.unshift(0);
t("Array.unshift", a.join(",") == "0,1,2,3");
var sh = a.shift();
t("Array.shift", sh == 0 && a.join(",") == "1,2,3");
var sl = a.slice(1,3);
t("Array.slice", sl.join(",") == "2,3");
var sp = a.splice(1,1);
t("Array.splice", sp.join(",") == "2" && a.join(",") == "1,3");
a.remove(3);
t("Array.remove", a.join(",") == "1");

var sparse = [];
sparse[3] = 4;
t("Sparse array JSON", JSON.stringify(sparse).indexOf("null") >= 0);
t("Sparse array join", sparse.join(",") == "null,null,null,4");
var sparseFirst = sparse.shift();
t("Sparse array shift", sparseFirst == null && sparse.join(",") == "null,null,4");
var sparseCopy = sparse.slice(0, 3);
t("Sparse array slice", sparseCopy.join(",") == "null,null,4");
var sparseOther = [];
sparseOther[2] = 9;
t("Sparse array indexOf", sparseOther.indexOf(9) == 2);
sparseOther.unshift(5);
t("Sparse array unshift", sparseOther.join(",") == "5,null,null,9");
var sparseRemoved = sparseOther.splice(1, 2);
t("Sparse array splice", sparseRemoved.join(",") == "null,null" && sparseOther.join(",") == "5,9");

// Object helpers / JSON
function makeTemporaryObject() {
    return {value: 7, method: function() { return this.value; }, self: function() { return this; }};
}
t("Temporary object method receiver", makeTemporaryObject().method() == 7);
t("Temporary object returned receiver", makeTemporaryObject().self().method() == 7);
var obj = {x:1, y:2};
var keys = Object.keys(obj).join(",");
t("Object.keys", keys.indexOf("x") >= 0 && keys.indexOf("y") >= 0);
var clone = obj.clone();
clone.x = 9;
t("Object.clone", obj.x == 1 && clone.x == 9);
var jsonObj = JSON.stringify({a:1});
t("JSON.stringify", jsonObj.indexOf("\"a\"") >= 0 && jsonObj.indexOf("1") >= 0);

// Environment-dependent but safe shape checks
t("Date", Date().length > 0);
t("randomUUID", randomUUID().length > 0);
t("biosUUID", biosUUID().length > 0);
t("file_exists returns number", file_exists("C:\\\\") == 0 || file_exists("C:\\\\") == 1);
t("dir_exists returns number", dir_exists("C:\\\\") == 0 || dir_exists("C:\\\\") == 1);

// Relative filesystem paths are resolved against this script, not the server process.
var pathTestDir = ".lutino-path-test-" + randomUUID();
var pathTestFile = pathTestDir + "/data.txt";
var pathTestCopy = pathTestDir + "/copy.txt";
var pathTestMoved = pathTestDir + "/moved.txt";
var pathTestAbsolute = dirname(_SERVER.SCRIPT_FILENAME) + "/" + pathTestFile;
t("relative mkdir", mkdir(pathTestDir) && dir_exists(pathTestDir));
t("relative save and absolute read", saveToFile(pathTestFile, "path test") && loadFromFile(pathTestAbsolute) == "path test");
t("relative and parent path read", loadFromFile("./" + pathTestFile) == "path test" && file_exists(pathTestDir + "/../" + pathTestFile));
t("relative copy and rename", copy(pathTestFile, pathTestCopy) && rename(pathTestCopy, pathTestMoved) && loadFromFile(pathTestMoved) == "path test");
var pathTestEntries = eval(scandir(pathTestDir));
t("relative scandir returns full paths", pathTestEntries.length == 2 && file_exists(pathTestEntries[0]) && file_exists(pathTestEntries[1]));
var commandOk = 1;
for (var commandIndex = 0; commandIndex < 10; commandIndex++) {
    if (!command("echo command-test > " + pathTestDir + "/command.txt")) commandOk = 0;
}
t("command runs relative to script", commandOk && file_exists(pathTestDir + "/command.txt"));
t("relative cleanup", unlink(pathTestFile) && unlink(pathTestMoved) && unlink(pathTestDir + "/command.txt") && rmdir(pathTestDir));

print("<section class='summary'><h2>テスト結果</h2><p>合計: " + total + "　成功: <span class='status-pass'>" + pass + "</span>　失敗: <span class='status-fail'>" + (total-pass) + "</span></p></section>");
?>
</section>
<a class="menu-link" href="/sample/tests/?">ファイルメニューに戻る</a>
</main>
</body>
</html>