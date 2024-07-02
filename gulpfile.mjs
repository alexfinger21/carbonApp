import gulp from "gulp"
import concat from "gulp-concat"
import uglify from "gulp-uglify"
import imagemin from "gulp-imagemin"

import {deleteAsync} from "del"

async function cleanCSS(cb) {
    //del (["web/build/static/styles/*.css"])
    const deleted = await deleteAsync(["web/build/**"])
    console.log("deleted: " + deleted.join("\n"))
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
    console.log("\n BULDING HTML \n")
    
    gulp.src(['web/dev/**', '!web/dev/static/styles/**/*.css'], {encoding: false})
    .pipe(gulp.dest('web/build'))
    .on('end', cb) // Wait for the stream to end before invoking the callback
}


function buildJS(cb) { //uglifies JS files
    gulp.src("web/dev/static/scripts/*.js")
    .pipe(uglify())
    .pipe(gulp.dest("web/build/static/scripts"))
    .on('end', cb)
}

function buildImages(cb) {
    gulp.src("web/dev/static/images/**", {encoding: false})
    .pipe(imagemin())
    .pipe(gulp.dest("web/build/static/images"))
    .on('end', cb)
}


function watchFiles(cb) { //watches files for changes
    gulp.watch(["web/dev/static/styles/*.css", "!web/dev/static/styles/greensky*"], gulp.series(cleanCSS, buildCSS, buildImages))
    gulp.watch("web/dev/static/templates/*.html", buildHTML)
    gulp.watch("web/dev/static/static/scripts/*.js", buildJS)
    .on('end', cb)
}

const buildAll = gulp.series(cleanCSS, buildCSS, buildHTML, buildJS, buildImages)

export default watchFiles
export {buildAll, buildCSS, buildHTML, buildJS, buildImages}
