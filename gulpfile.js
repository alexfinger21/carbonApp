const gulp = require("gulp")
const concat = require("gulp-concat")
const uglify = require("gulp-uglify")

const del = import('del');

async function cleanCSS(cb) {
    //del (["web/build/static/styles/*.css"])
    const {deleteAsync} = await del
    const deleted = await deleteAsync(["web/build/static/styles/*.css"])
    const deleted2 = await deleteAsync(["web/dev/static/styles/greensky.css"])
    console.log("deleted: " + deleted.join("\n") + ", " + deleted2.join("\n"))
    cb()
}

function buildCSS(cb) { //concatenates all the CSS into one file
    gulp.src("web/dev/static/styles/*.css")
    .pipe(concat("greensky.css"))
    .pipe(gulp.dest("web/build/static/styles"))
    .pipe(gulp.dest("web/dev/static/styles"))
    .on('end', cb)
}

function buildHTML(cb) {
    gulp.src(['web/dev/**', '!web/dev/static/styles/**/*.css'])
    .pipe(gulp.dest('web/build'))
    .on('end', cb) // Wait for the stream to end before invoking the callback
}


function buildJS(cb) { //uglifies JS files
    gulp.src("web/dev/static/scripts/*.js")
    .pipe(uglify())
    .pipe(gulp.dest("web/build/static/scripts"))
    .on('end', cb)
}

function watchFiles(cb) { //watches files for changes
    gulp.watch(["web/dev/static/styles/*.css", "!web/dev/static/styles/greensky*"], gulp.series(cleanCSS, buildCSS))
    gulp.watch("web/dev/static/templates/*.html", buildHTML)
    gulp.watch("web/dev/static/static/scripts/*.js", buildJS)
    .on('end', cb)
}
exports.default = watchFiles

exports.buildAll = gulp.series(cleanCSS, buildCSS, buildHTML, buildJS)
exports.buildCSS = buildCSS
exports.buildHTML = buildHTML
exports.buildJS = buildJS
