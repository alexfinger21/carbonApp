const gulp = require("gulp")
const concat = require("gulp-concat")
const uglify = require("gulp-uglify")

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
    gulp.watch("web/dev/static/styles/*.css", buildCSS)
    gulp.watch("web/dev/static/templates/*.html", buildHTML)
    gulp.watch("web/dev/static/static/scripts/*.js", buildJS)
    .on('end', cb)
}
exports.default = watchFiles

exports.buildAll = gulp.parallel(buildCSS, buildJS, buildHTML)
exports.buildCSS = buildCSS
exports.buildHTML = buildHTML
exports.buildJS = buildJS
