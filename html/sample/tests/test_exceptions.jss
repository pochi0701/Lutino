<!DOCTYPE html>
<html lang="ja">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>例外処理テスト</title>
    <link rel="stylesheet" href="/sample/tests/test-results.css">
</head>
<body>
<main class="test-page">
    <h1>例外処理テスト</h1>
    <section class="test-results">
<?
var failures = 0;
var total = 0;
function check(name, passed) {
    total++;
    if (!passed) failures++;
    print("<div class='test-result'><span class='test-name'>" + name + "</span><span class='test-status " + (passed ? "status-pass" : "status-fail") + "'>" + (passed ? "PASS" : "FAIL") + "</span></div>\n");
}

function nativeFailure() {
    restful("GET", "invalid-url", "");
}

function catchNative() {
    let marker = 17;
    var caught = false;
    try {
        let marker = 99;
        nativeFailure();
    } catch (e) {
        caught = e.indexOf("Invalid HTTP URL") >= 0;
    }
    return caught && marker == 17;
}

var repeated = true;
for (var i = 0; i < 50; i++) {
    if (!catchNative()) repeated = false;
}
check("Repeated native exceptions preserve scopes", repeated);

function catchArgumentFailure() {
    function identity(value) { return value; }
    let marker = 23;
    try {
        identity(nativeFailure());
    } catch (e) {
        return marker == 23;
    }
    return false;
}
check("Exception while evaluating an argument", catchArgumentFailure());

function catchEvalFailure() {
    let marker = 31;
    try {
        eval("restful('GET', 'invalid-url', '');");
    } catch (e) {
        return marker == 31;
    }
    return false;
}
check("Eval restores interpreter state after an exception", catchEvalFailure());

function catchMultiExpressionEvalFailure() {
    try {
        eval("1; 2 + restful('GET', 'invalid-url', '');");
    } catch (e) {
        return e.indexOf("Invalid HTTP URL") >= 0;
    }
    return false;
}
check("Eval releases earlier expression after an exception", catchMultiExpressionEvalFailure());

function nestedThrow() {
    try {
        nativeFailure();
    } catch (e) {
        throw {message: e, value: 42};
    }
}
var finalCount = 0;
function catchRethrow() {
    var caught = false;
    try {
        try {
            nestedThrow();
        } finally {
            finalCount++;
        }
    } catch (e) {
        caught = e.value == 42 && e.message.indexOf("Invalid HTTP URL") >= 0;
    }
    return caught;
}
check("Rethrow survives function and finally scopes", catchRethrow() && finalCount == 1);

function finallyAfterCatchFailure() {
    try {
        try { throw "first"; }
        catch (e) { nativeFailure(); }
        finally { finalCount++; }
    } catch (e) {
        return e.indexOf("Invalid HTTP URL") >= 0;
    }
    return false;
}
check("Finally runs when catch throws", finallyAfterCatchFailure() && finalCount == 2);

function catchLoopFailures() {
    var caught = 0;
    var i = 0;
    try {
        while (i < 3) {
            i++;
            if (i == 2) throw "while";
        }
    } catch (e) {
        if (e == "while") caught++;
    }
    i = 0;
    try {
        do {
            i++;
            if (i == 2) throw "do";
        } while (i < 3);
    } catch (e) {
        if (e == "do") caught++;
    }
    return caught == 2;
}
check("Loop exceptions restore execution", catchLoopFailures());

function failDuringCreation() { throw "creation"; }
function ThrowingConstructor() { throw "constructor"; }
function catchOperandFailures() {
    var caught = 0;
    try { var a = 2 + failDuringCreation(); }
    catch (e) { if (e == "creation") caught++; }
    try { var b = 2 * failDuringCreation(); }
    catch (e) { if (e == "creation") caught++; }
    return caught == 2 && 2 + 3 * 4 == 14;
}
check("Arithmetic exceptions preserve subsequent evaluation", catchOperandFailures());

function catchAdditionalOperandFailures() {
    var caught = 0;
    try { var a = 1 << failDuringCreation(); }
    catch (e) { if (e == "creation") caught++; }
    try { var b = 1 < failDuringCreation(); }
    catch (e) { if (e == "creation") caught++; }
    try { var c = 1 & failDuringCreation(); }
    catch (e) { if (e == "creation") caught++; }
    try { missingFunction(); }
    catch (e) { caught++; }
    const fixed = 1;
    try { fixed = 2; } catch (e) { caught++; }
    try { fixed += 2; } catch (e) { caught++; }
    try { var d = ++fixed; } catch (e) { caught++; }
    return caught == 7 && fixed == 1;
}
check("Other operator exceptions preserve execution", catchAdditionalOperandFailures());

function catchCreationFailures() {
    var caught = 0;
    try { var obj = {value: failDuringCreation()}; }
    catch (e) { if (e == "creation") caught++; }
    try { var arr = [failDuringCreation()]; }
    catch (e) { if (e == "creation") caught++; }
    try { var instance = new ThrowingConstructor(); }
    catch (e) { if (e == "constructor") caught++; }
    var obj = {value: 7};
    var arr = [8];
    return caught == 3 && obj.value == 7 && arr[0] == 8;
}
check("Creation exceptions preserve subsequent values", catchCreationFailures());

function catchInvalidArray(source) {
    try {
        eval(source);
    } catch (e) {
        return true;
    }
    return false;
}
check("Invalid array literals raise exceptions",
    catchInvalidArray("[") && catchInvalidArray("[1") &&
    catchInvalidArray("[1,") && catchInvalidArray("[,]") &&
    catchInvalidArray("[[") && catchInvalidArray("0 && ["));
var emptyArray = eval("[]");
var valuesArray = eval("[1, 2]");
var trailingArray = eval("[3,]");
check("Array literals work after errors",
    emptyArray.length == 0 && valuesArray[0] == 1 &&
    valuesArray[1] == 2 && trailingArray[0] == 3 && trailingArray.length == 1);

function catchFirstLoopFailures() {
    var caught = 0;
    try { while (true) { throw "while"; } }
    catch (e) { if (e == "while") caught++; }
    try { do {} while (failDuringCreation()); }
    catch (e) { if (e == "creation") caught++; }
    return caught == 2;
}
check("First loop iteration and condition exceptions", catchFirstLoopFailures());

function add(a, b) { return a + b; }
check("Functions still work after exceptions", add(3, 4) == 7 && catchNative());
print("<section class='summary'><h2>テスト結果</h2><p>合計: " + total + "　成功: <span class='status-pass'>" + (total - failures) + "</span>　失敗: <span class='status-fail'>" + failures + "</span></p>");
if (failures == 0) {
    print("<p class='test-status status-pass'>すべて成功</p></section>");
} else {
    print("<p class='test-status status-fail'>失敗したテストがあります</p></section>");
}
?>
    </section>
    <a class="menu-link" href="/sample/tests/?">ファイルメニューに戻る</a>
</main>
</body>
</html>
