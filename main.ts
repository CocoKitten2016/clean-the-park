namespace SpriteKind {
    export const TrashBag = SpriteKind.create()
    export const TrashCan = SpriteKind.create()
    export const Flag = SpriteKind.create()
    export const MovingPlatform = SpriteKind.create()
    export const Hazard = SpriteKind.create()
}
/**
 * ─── Variable declarations ────────────────────────────────────────────────────
 */
// ─── Flag overlap: level transition or win ────────────────────────────────────
sprites.onOverlap(SpriteKind.Player, SpriteKind.Flag, function (sprite, otherSprite) {
    if (currentLevel == 1 && info.score() < 50) {
        game.splash("Collect more trash first!", "Need 50 points to progress")
        return
    }
    if (currentLevel == 2 && info.score() < 75) {
        game.splash("Not enough clean-up!", "Need 75 points to finish Level 2")
        return
    }
    if (currentLevel == 1) {
        game.splash("Level 1 Complete!", "Now for Level 2 — HURRY!")
        currentLevel = 2
        loadLevel(2)
    } else {
        lifeBonus = info.life() * 25
        timeBonus = info.countdown()
        info.changeScoreBy(lifeBonus)
        info.changeScoreBy(timeBonus)
        game.splash("+" + lifeBonus + " life bonus!  +" + timeBonus + " time bonus!", "Final Score: " + info.score())
        game.over(true, effects.confetti)
    }
})
// ─── Helper: place a static platform sprite ───────────────────────────────────
function addPlatform (img2: Image, x: number, y: number) {
    p = sprites.create(img2, SpriteKind.Food)
    p.setPosition(x, y)
    platforms.push(p)
}
// ─── Jump control with double jump ────────────────────────────────────────────
controller.A.onEvent(ControllerButtonEvent.Pressed, function () {
    if (playerOnGround) {
        mySprite.vy = -180
        jumpsLeft = 1
        music.play(music.melodyPlayable(music.jumpUp), music.PlaybackMode.InBackground)
    } else if (jumpsLeft > 0) {
        mySprite.vy = -160
        jumpsLeft += -1
        effects.starField.startScreenEffect(100)
        music.play(music.melodyPlayable(music.jumpUp), music.PlaybackMode.InBackground)
    }
})
// ─── Countdown end (registered once, works for Level 2) ──────────────────────
info.onCountdownEnd(function () {
    if (currentLevel == 2) {
        info.changeLifeBy(-1)
        music.play(music.melodyPlayable(music.smallCrash), music.PlaybackMode.InBackground)
        mySprite.setPosition(20, 80)
        mySprite.vy = 0
        mySprite.vx = 0
        scene.cameraFollowSprite(mySprite)
        info.startCountdown(60)
    }
})
// ─── Helper: place a trash bag ────────────────────────────────────────────────
function addTrashBag (x: number, y: number) {
    tb = sprites.create(trashBagImage, SpriteKind.TrashBag)
    tb.setPosition(x, y)
}
// ─── Helper: place a trash can ────────────────────────────────────────────────
function addTrashCan (x: number, y: number) {
    tc = sprites.create(trashCanImage, SpriteKind.TrashCan)
    tc.setPosition(x, y)
}
// ─── Load level ───────────────────────────────────────────────────────────────
function loadLevel (levelNum: number) {
    // STEP 1: Set tilemap FIRST so clearLevel() wipes walls on the right map
    if (levelNum == 1) {
        tiles.setCurrentTilemap(tilemap`level1`)
        scene.setBackgroundColor(9)
    } else {
        tiles.setCurrentTilemap(tilemap`level5`)
        scene.setBackgroundColor(13)
    }
    // STEP 2: Now safe to clear
    clearLevel()
    mySprite.setPosition(20, 80)
    mySprite.vy = 0
    mySprite.vx = 0
    scene.cameraFollowSprite(mySprite)
    if (levelNum == 1) {
        controller.moveSprite(mySprite, 100, 0)
        info.stopCountdown()
        info.startCountdown(180)
        for (let tx2 = 0; tx2 <= 31; tx2++) {
            for (let ty2 = 0; ty2 <= 31; ty2++) {
                location = tiles.getTileLocation(tx2, ty2)
                if (tiles.tileAtLocationEquals(location, assets.tile`myTile0`)) {
                    tiles.setWallAt(location, true)
                    platform = sprites.create(platformTile, SpriteKind.Food)
                    tiles.placeOnTile(platform, location)
                    platforms.push(platform)
                } else if (tiles.tileAtLocationEquals(location, sprites.castle.tileGrass3)) {
                    tiles.setWallAt(location, true)
                    platform = sprites.create(grassTile, SpriteKind.Food)
                    tiles.placeOnTile(platform, location)
                    platforms.push(platform)
                } else if (tiles.tileAtLocationEquals(location, assets.tile`myTile3`)) {
                    tb2 = sprites.create(trashBagImage, SpriteKind.TrashBag)
                    tiles.placeOnTile(tb2, location)
                    tiles.setTileAt(location, assets.tile`myTile1`)
                } else if (tiles.tileAtLocationEquals(location, assets.tile`myTile2`)) {
                    tc2 = sprites.create(trashCanImage, SpriteKind.TrashCan)
                    tiles.placeOnTile(tc2, location)
                    tiles.setTileAt(location, assets.tile`myTile1`)
                } else if (tiles.tileAtLocationEquals(location, assets.tile`myTile5`)) {
                    hz = sprites.create(hazardImage, SpriteKind.Hazard)
                    tiles.placeOnTile(hz, location)
                    tiles.setTileAt(location, assets.tile`myTile1`)
                } else if (tiles.tileAtLocationEquals(location, assets.tile`myTile4`)) {
                    createMovingPlatform(movingPlatformImage, location.x, location.y, 30, 0)
                    tiles.setTileAt(location, assets.tile`myTile1`)
                }
            }
        }
        f1 = sprites.create(flagImage, SpriteKind.Flag)
        f1.setPosition(480, 45)
    } else if (levelNum == 2) {
        controller.moveSprite(mySprite, 120, 0)
        info.startCountdown(90)
        for (let tx22 = 0; tx22 <= 31; tx22++) {
            for (let ty22 = 0; ty22 <= 31; ty22++) {
                location = tiles.getTileLocation(tx22, ty22)
                if (tiles.tileAtLocationEquals(location, assets.tile`myTile0`)) {
                    tiles.setWallAt(location, true)
                    platform = sprites.create(platformTile, SpriteKind.Food)
                    tiles.placeOnTile(platform, location)
                    platforms.push(platform)
                } else if (tiles.tileAtLocationEquals(location, sprites.castle.tileGrass3)) {
                    tiles.setWallAt(location, true)
                    platform = sprites.create(grassTile, SpriteKind.Food)
                    tiles.placeOnTile(platform, location)
                    platforms.push(platform)
                } else if (tiles.tileAtLocationEquals(location, assets.tile`myTile3`)) {
                    tb2 = sprites.create(trashBagImage, SpriteKind.TrashBag)
                    tiles.placeOnTile(tb2, location)
                    tiles.setTileAt(location, assets.tile`myTile1`)
                } else if (tiles.tileAtLocationEquals(location, assets.tile`myTile2`)) {
                    tc2 = sprites.create(trashCanImage, SpriteKind.TrashCan)
                    tiles.placeOnTile(tc2, location)
                    tiles.setTileAt(location, assets.tile`myTile1`)
                } else if (tiles.tileAtLocationEquals(location, assets.tile`myTile5`)) {
                    hz = sprites.create(hazardImage, SpriteKind.Hazard)
                    tiles.placeOnTile(hz, location)
                    tiles.setTileAt(location, assets.tile`myTile1`)
                } else if (tiles.tileAtLocationEquals(location, assets.tile`myTile4`)) {
                    createMovingPlatform(movingPlatformImage, location.x, location.y, 50, 0)
                    tiles.setTileAt(location, assets.tile`myTile1`)
                }
            }
        }
        f2 = sprites.create(flagImage, SpriteKind.Flag)
        f2.setPosition(470, 75)
    }
}
// ─── Helper: place a hazard ───────────────────────────────────────────────────
function addHazard (x: number, y: number) {
    h = sprites.create(hazardImage, SpriteKind.Hazard)
    h.setPosition(x, y)
}
// ─── Helper: create a moving platform ────────────────────────────────────────
function createMovingPlatform (img2: Image, x: number, y: number, vx: number, vy: number) {
    movingPlatform = sprites.create(img2, SpriteKind.MovingPlatform)
    movingPlatform.setPosition(x, y)
    movingPlatform.vx = vx
    movingPlatform.vy = vy
    movingPlatform.setFlag(SpriteFlag.GhostThroughWalls, true)
    platforms.push(movingPlatform)
    movingPlatforms.push(movingPlatform)
    platformStartX.push(x)
    platformStartY.push(y)
}
// ─── Collectibles ─────────────────────────────────────────────────────────────
sprites.onOverlap(SpriteKind.Player, SpriteKind.TrashBag, function (sprite, otherSprite) {
    otherSprite.destroy()
    info.changeScoreBy(5)
    music.play(music.melodyPlayable(music.baDing), music.PlaybackMode.InBackground)
})
sprites.onOverlap(SpriteKind.Player, SpriteKind.TrashCan, function (sprite, otherSprite) {
    if (info.score() >= 20) {
        otherSprite.destroy()
        info.changeScoreBy(25)
        music.play(music.melodyPlayable(music.powerUp), music.PlaybackMode.InBackground)
        effects.confetti.startScreenEffect(500)
    } else {
        game.splash("Need 20 points!", "Collect more trash bags first")
    }
})
sprites.onOverlap(SpriteKind.Player, SpriteKind.Hazard, function (sprite, otherSprite) {
    info.changeLifeBy(-1)
    music.play(music.melodyPlayable(music.smallCrash), music.PlaybackMode.InBackground)
    mySprite.setPosition(20, 80)
    mySprite.vy = 0
    mySprite.vx = 0
    scene.cameraFollowSprite(mySprite)
})
// ─── Clear all level sprites AND wipe tilemap walls ───────────────────────────
function clearLevel () {
    for (let s of platforms) {
        s.destroy()
    }
    platforms = []
    movingPlatforms = []
    platformStartX = []
    platformStartY = []
    for (let t of sprites.allOfKind(SpriteKind.TrashBag)) {
        t.destroy()
    }
    for (let u of sprites.allOfKind(SpriteKind.TrashCan)) {
        u.destroy()
    }
    for (let v of sprites.allOfKind(SpriteKind.Hazard)) {
        v.destroy()
    }
    for (let w of sprites.allOfKind(SpriteKind.Flag)) {
        w.destroy()
    }
    for (let tx = 0; tx <= 31; tx++) {
        for (let ty = 0; ty <= 31; ty++) {
            tiles.setWallAt(tiles.getTileLocation(tx, ty), false)
        }
    }
}
let startY = 0
let startX = 0
let mp2: Sprite = null
let verticalRange = 0
let movementRange = 0
let platformStartY: number[] = []
let platformStartX: number[] = []
let movingPlatforms: Sprite[] = []
let movingPlatform: Sprite = null
let h: Sprite = null
let f2: Sprite = null
let f1: Sprite = null
let hz: Sprite = null
let tc2: Sprite = null
let tb2: Sprite = null
let platform: Sprite = null
let location: tiles.Location = null
let tc: Sprite = null
let tb: Sprite = null
let jumpsLeft = 0
let playerOnGround = false
let platforms: Sprite[] = []
let p: Sprite = null
let timeBonus = 0
let lifeBonus = 0
let mySprite: Sprite = null
let flagImage: Image = null
let movingPlatformImage: Image = null
let hazardImage: Image = null
let trashCanImage: Image = null
let trashBagImage: Image = null
let platformTile: Image = null
let grassTile: Image = null
let currentLevel = 0
// ─── Global state ─────────────────────────────────────────────────────────────
currentLevel = 1
// ─── Images ───────────────────────────────────────────────────────────────────
grassTile = img`
    7 7 7 7 7 7 7 7 7 7 7 7 7 7 7 7 
    7 d d 7 7 d 7 7 7 7 d 7 7 d d 7 
    7 7 d d d 7 7 d 7 d 7 7 d d 7 7 
    7 7 7 7 7 7 7 7 7 7 d 7 7 7 7 7 
    7 d d 7 7 7 7 7 7 7 7 7 7 d d 7 
    7 7 d 7 7 7 7 7 7 7 7 7 7 d 7 7 
    7 7 7 7 7 7 d 7 7 d 7 7 7 7 7 7 
    7 7 7 d 7 7 7 7 d 7 7 7 d 7 7 7 
    7 d 7 7 7 7 7 7 7 7 7 7 7 7 d 7 
    7 d 7 7 d 7 7 7 7 7 7 d 7 7 d 7 
    7 7 7 7 7 7 7 d 7 7 7 7 7 7 7 7 
    7 7 7 7 7 7 7 7 7 7 7 d 7 7 7 7 
    7 7 d 7 7 7 7 7 7 7 7 7 7 d 7 7 
    7 7 d d 7 d 7 7 7 7 d 7 d d 7 7 
    7 7 7 7 7 7 7 7 7 7 7 7 7 7 7 7 
    7 7 7 7 7 7 7 7 7 7 7 7 7 7 7 7 
    `
platformTile = img`
    e e e e e e e e e e e e e e e e 
    e c c c c c c c c c c c c c c e 
    e c b b b b b b b b b b b b c e 
    e c b d d b b d d b b d d b c e 
    e c b b b b b b b b b b b b c e 
    e c b b d d b b b b d d b b c e 
    e c b b b b b b b b b b b b c e 
    e c b d d b b d d b b d d b c e 
    e c b b b b b b b b b b b b c e 
    e c b b b b d d d d b b b b c e 
    e c b b d d b b b b d d b b c e 
    e c b b b b b b b b b b b b c e 
    e c b d d b b d d b b d d b c e 
    e c b b b b b b b b b b b b c e 
    e c c c c c c c c c c c c c c e 
    e e e e e e e e e e e e e e e e 
    `
trashBagImage = img`
    . . 1 1 f 1 f 1 1 f 1 f 1 1 . . 
    . . 1 f f d d d d d d f f 1 . . 
    . . 1 f d d d d d d d d f 1 . . 
    . . 1 f d d d d d d d d f 1 . . 
    . . 1 f f d d d d d d f f 1 . . 
    . . . 1 f 4 e e 4 4 e f 1 . . . 
    . 1 1 f b b b b b b b b f 1 1 . 
    1 1 f b b b b b b b b b b f 1 1 
    1 f c b b b b c c c b b b b f 1 
    1 f b b b b c c b c b b c c f 1 
    1 f b b b c b c b b b b b b f 1 
    1 f b b c c c c b c c b b b f 1 
    1 f b b c b b b c b b b b b f 1 
    1 f b b b b b b b b b b b b f 1 
    1 1 f b b b b b b b b b b f 1 1 
    . 1 1 f f f f f f f f f f 1 1 . 
    . . 1 1 1 1 1 1 1 1 1 1 1 1 . . 
    `
trashCanImage = img`
    . . . . . . . . . . . . . . . . 
    . . . f f f f f f f f f . . . . 
    . . f e e e e e e e e e f . . . 
    . . f e 7 7 7 7 7 7 7 e f . . . 
    . . . f f f f f f f f f . . . . 
    . . . f e 7 7 7 7 7 e f . . . . 
    . . . f e 7 7 7 7 7 e f . . . . 
    . . . f e 7 7 7 7 7 e f . . . . 
    . . . f e 7 7 7 7 7 e f . . . . 
    . . . f e 7 7 7 7 7 e f . . . . 
    . . . f e 7 7 7 7 7 e f . . . . 
    . . . f e 7 7 7 7 7 e f . . . . 
    . . . f e 7 7 7 7 7 e f . . . . 
    . . . f e e e e e e e f . . . . 
    . . . . f f f f f f f . . . . . 
    . . . . . . . . . . . . . . . . 
    `
hazardImage = img`
    . . . . . . . . . . . . . . . . 
    . . . . . . . . . . . . . . . . 
    . . . . . . . . . . . . . . . . 
    . . . . . . . . . . . . . . . . 
    . . . . . . . . . . . . . . . . 
    . . . . . . . . . . . . . . . . 
    . . . . . 2 . . . 2 . . . . . . 
    . . . . 2 2 2 . 2 2 2 . . . . . 
    . . . 2 2 2 2 2 2 2 2 2 . . . . 
    . . 2 2 2 2 2 2 2 2 2 2 2 . . . 
    . 2 2 2 2 2 2 2 2 2 2 2 2 2 . . 
    2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 . 
    2 4 4 2 2 4 4 2 2 4 4 2 2 4 4 2 
    2 4 4 2 2 4 4 2 2 4 4 2 2 4 4 2 
    2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 
    2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 
    `
movingPlatformImage = img`
    6 6 6 6 6 6 6 6 6 6 6 6 6 6 6 6 6 6 6 6 6 6 6 6 6 6 6 6 6 6 6 6 
    6 8 8 8 8 8 8 8 8 8 8 8 8 8 8 8 8 8 8 8 8 8 8 8 8 8 8 8 8 8 8 6 
    6 8 9 9 9 1 1 9 9 9 9 1 1 9 9 9 9 1 1 9 9 9 9 1 1 9 9 9 9 9 8 6 
    6 8 9 9 9 1 1 9 9 9 9 1 1 9 9 9 9 1 1 9 9 9 9 1 1 9 9 9 9 9 8 6 
    6 8 9 9 9 9 9 9 9 9 9 9 9 9 9 9 9 9 9 9 9 9 9 9 9 9 9 9 9 9 8 6 
    6 8 9 9 9 9 9 9 9 9 9 9 9 9 9 9 9 9 9 9 9 9 9 9 9 9 9 9 9 9 8 6 
    6 8 8 8 8 8 8 8 8 8 8 8 8 8 8 8 8 8 8 8 8 8 8 8 8 8 8 8 8 8 8 6 
    6 6 6 6 6 6 6 6 6 6 6 6 6 6 6 6 6 6 6 6 6 6 6 6 6 6 6 6 6 6 6 6 
    `
flagImage = img`
    . . . . . . . . . . . . . . . . 
    . . . . . . . 2 2 2 2 2 . . . . 
    . . . . . . . 2 5 5 5 2 2 . . . 
    . . . . . . . 2 5 5 5 5 2 2 . . 
    . . . . . . . 2 5 5 5 5 2 . . . 
    . . . . . . . 2 2 2 2 2 . . . . 
    . . . . . . . e . . . . . . . . 
    . . . . . . . e . . . . . . . . 
    . . . . . . . e . . . . . . . . 
    . . . . . . . e . . . . . . . . 
    . . . . . . . e . . . . . . . . 
    . . . . . . . e . . . . . . . . 
    . . . . . . . e . . . . . . . . 
    . . . . . . . e . . . . . . . . 
    . . . . . . . e . . . . . . . . 
    . . . . . . . . . . . . . . . . 
    `
// ─── Create player ────────────────────────────────────────────────────────────
mySprite = sprites.create(img`
    . . . . . . f f f f . . . . . . 
    . . . . f f f 7 7 f f f . . . . 
    . . . f f f 7 7 7 7 f f f . . . 
    . . f f f e e e e e e f f f . . 
    . . f f e 7 7 7 7 7 7 e e f . . 
    . . f e 7 f f f f f f 7 e f . . 
    . . f f f f e e e e f f f f . . 
    . f f e f b f 4 4 f b f e f f . 
    . f e e 4 1 f d d f 1 4 e e f . 
    . . f e e d d d d d d e e f . . 
    . . . f e e 4 4 4 4 e e f . . . 
    . . e 4 f 2 2 2 2 2 2 f 4 e . . 
    . . 4 d f 2 2 2 2 2 2 f d 4 . . 
    . . 4 4 f 8 8 5 5 8 8 f 4 4 . . 
    . . . . . f f f f f f . . . . . 
    . . . . . f f . . f f . . . . . 
    `, SpriteKind.Player)
animation.runImageAnimation(
mySprite,
[img`
    . . . . . . f f f f . . . . . . 
    . . . . f f f 7 7 f f f . . . . 
    . . . f f f 7 7 7 7 f f f . . . 
    . . f f f e e e e e e f f f . . 
    . . f f e 7 7 7 7 7 7 e e f . . 
    . . f e 7 f f f f f f 7 e f . . 
    . . f f f f e e e e f f f f . . 
    . f f e f b f 4 4 f b f e f f . 
    . f e e 4 1 f d d f 1 4 e e f . 
    . . f e e d d d d d d e e f . . 
    . . . f e e 4 4 4 4 e e f . . . 
    . . e 4 f 2 2 2 2 2 2 f 4 e . . 
    . . 4 d f 2 2 2 2 2 2 f d 4 . . 
    . . 4 4 f 8 8 5 5 8 8 f 4 4 . . 
    . . . . . f f f f f f . . . . . 
    . . . . . f f . . f f . . . . . 
    `,img`
    . . . . . . . . . . . . . . . . 
    . . . . . . f f f f . . . . . . 
    . . . . f f f 7 7 f f f . . . . 
    . . . f f f 7 7 7 7 f f f . . . 
    . . f f f e e e e e e f f f . . 
    . . f f e 7 7 7 7 7 7 e e f . . 
    . f f e 7 f f f f f f 7 e f f . 
    . f f f f f e e e e f f f f f . 
    . . f e f b f 4 4 f b f e f . . 
    . . f e 4 1 f d d f 1 4 e f . . 
    . . . f e 4 d d d d 4 e f e . . 
    . . f e f 2 2 2 2 e d d 4 e . . 
    . . e 4 f 2 2 2 2 e d d e . . . 
    . . . . f 8 8 5 5 f e e . . . . 
    . . . . f f f f f f f . . . . . 
    . . . . f f f . . . . . . . . . 
    `,img`
    . . . . . . f f f f . . . . . . 
    . . . . f f f 7 7 f f f . . . . 
    . . . f f f 7 7 7 7 f f f . . . 
    . . f f f e e e e e e f f f . . 
    . . f f e 7 7 7 7 7 7 e e f . . 
    . . f e 7 f f f f f f 7 e f . . 
    . . f f f f e e e e f f f f . . 
    . f f e f b f 4 4 f b f e f f . 
    . f e e 4 1 f d d f 1 4 e e f . 
    . . f e e d d d d d d e e f . . 
    . . . f e e 4 4 4 4 e e f . . . 
    . . e 4 f 2 2 2 2 2 2 f 4 e . . 
    . . 4 d f 2 2 2 2 2 2 f d 4 . . 
    . . 4 4 f 8 8 5 5 8 8 f 4 4 . . 
    . . . . . f f f f f f . . . . . 
    . . . . . f f . . f f . . . . . 
    `,img`
    . . . . . . . . . . . . . . . . 
    . . . . . . f f f f . . . . . . 
    . . . . f f f 7 7 f f f . . . . 
    . . . f f f 7 7 7 7 f f f . . . 
    . . f f f e e e e e e f f f . . 
    . . f e e 7 7 7 7 7 7 e f f . . 
    . f f e 7 f f f f f f 7 e f f . 
    . f f f f f e e e e f f f f f . 
    . . f e f b f 4 4 f b f e f . . 
    . . f e 4 1 f d d f 1 4 e f . . 
    . . e f e 4 d d d d 4 e f . . . 
    . . e 4 d d e 2 2 2 2 f e f . . 
    . . . e d d e 2 2 2 2 f 4 e . . 
    . . . . e e f 5 5 8 8 f . . . . 
    . . . . . f f f f f f f . . . . 
    . . . . . . . . . f f f . . . . 
    `],
100,
true
)
controller.moveSprite(mySprite, 100, 0)
mySprite.ay = 350
info.setScore(0)
info.setLife(3)
info.startCountdown(180)
// ─── Intro splash then load level 1 ──────────────────────────────────────────
game.splash("Clean Up the Park!")
game.splash("Trash bags = 5pts", "Trash cans = 25pts")
game.splash("Double jump with A!", "Get 50 pts for L1, 75 for L2!")
loadLevel(1)
// ─── Main update: platform collision + fall detection ─────────────────────────
game.onUpdate(function () {
    playerOnGround = false
    if (mySprite.isHittingTile(CollisionDirection.Bottom)) {
        playerOnGround = true
    }
    for (let p3 of platforms) {
        if (mySprite.vy >= 0) {
            if (mySprite.right > p3.left + 3 && mySprite.left < p3.right - 3) {
                if (mySprite.bottom >= p3.top - 4 && mySprite.bottom <= p3.top + 8) {
                    mySprite.bottom = p3.top
                    mySprite.vy = 0
                    playerOnGround = true
                    if (p3.kind() == SpriteKind.MovingPlatform) {
                        mySprite.x += p3.vx * 0.02
                        mySprite.y += p3.vy * 0.02
                    }
                    break;
                }
            }
        }
    }
    if (mySprite.y > scene.screenHeight() + 10) {
        info.changeLifeBy(-1)
        mySprite.setPosition(20, 80)
        mySprite.vy = 0
        mySprite.vx = 0
        scene.cameraFollowSprite(mySprite)
    }
})
// ─── Moving platform bounce ───────────────────────────────────────────────────
game.onUpdateInterval(100, function () {
    movementRange = 64
    verticalRange = 32
    for (let i = 0; i <= movingPlatforms.length - 1; i++) {
        mp2 = movingPlatforms[i]
        if (mp2.vx != 0) {
            startX = platformStartX[i]
            if (mp2.x <= startX - movementRange) {
                mp2.x = startX - movementRange
                mp2.vx = Math.abs(mp2.vx)
            } else if (mp2.x >= startX + movementRange) {
                mp2.x = startX + movementRange
                mp2.vx = 0 - Math.abs(mp2.vx)
            }
        }
        if (mp2.vy != 0) {
            startY = platformStartY[i]
            if (mp2.y <= startY - verticalRange) {
                mp2.y = startY - verticalRange
                mp2.vy = Math.abs(mp2.vy)
            } else if (mp2.y >= startY + verticalRange) {
                mp2.y = startY + verticalRange
                mp2.vy = 0 - Math.abs(mp2.vy)
            }
        }
    }
})
