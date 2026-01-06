import { CACHE_TIMEOUT } from "./constants"
import { consoleLog } from "./util"

const globalCaches = {
    aircraft: null,
    leaderboard: null
}

function getGlobalCache(type) {
    return globalCaches[type]
}

function setGlobalCache(newCache) {
    Object.assign(globalCaches, newCache)
}

function calculateFrequencies(str) {
    frequencyArray = {}

    for (let i = 0; i<str.length; i++) {
        char = str.charAt(i)

        if (frequencyArray[char] == null) {
            frequencyArray[char] = 1
        } else {
            frequencyArray[char]++
        }
    }

    return frequencyArray
}

class Node { 
    constructor(val, left=null, right=null) {
        this.val = val
        this.left = left
        this.right = right
        this.order = null
    }

    set leftNode(left) {
        this.left = left
    }

    set rightNode(right) {
        this.right = right
    }

    set value(val) {
        this.val = val
    }

    get value() {
        return typeof(this.val) == "number" ? this.val : this.val[1]
    }

    get wholeValue() {
        return this.val
    }

    get rightNode() {
        return this.right
    }

    get leftNode() {
        return this.left
    }

    set orderValue(str) {
        this.order = str
    } 

    get orderValue() {
        return this.order
    } 
}

function convertToBinary(str) {
    resArr = new Uint8Array(Math.floor(str.length/8))

    for (let i = 0; i<Math.floor(str.length/8); i++) {
        let num = 0
        for (let j = 0; j<8; j++) {
            if (Number(str.substring(i * 8 + j, i * 8 + j + 1) == 1)) {
                num += Math.pow(2, 7-j)
            }
        }

        resArr[i] = num
    }

    //consoleLog(resArr.max)

    //since last 8 chars can't go into a byte, we do this in order to preserve all of the data
    return [resArr, str.substring(str.length - str.length%8, str.length)]
}

function assignValues(tree, val, freqTable) {
    if (tree != null) {
        tree.orderValue = val

        if (typeof(tree.wholeValue) == "object") {
            ////consoleLog(tree.wholeValue[0])
            freqTable[tree.wholeValue[0]] = val
            ////consoleLog(val)
        }
        assignValues(tree.leftNode, val + "0", freqTable)
        assignValues(tree.rightNode, val + "1", freqTable)

    }
}

function encode(value) {
    frequencyDict = calculateFrequencies(value)
    frequencies = Object.entries(frequencyDict)
    
    frequencies.sort((a, b) => {
        if (b[1] - a[1] == 0) {
            return b[0].localeCompare(a[0])
        }
        
        return b[1] - a[1]
    })
    frequencyRes = JSON.parse(JSON.stringify(frequencies))

    frequencies = frequencies.map(val => new Node(val))

    const freqLen = frequencies.length

    for (let i = 0; i<freqLen-1; i++) {
        rootNode = new Node(frequencies[frequencies.length - 1].value + frequencies[frequencies.length - 2].value)
        rootNode.leftNode = frequencies[frequencies.length - 1]
        rootNode.rightNode = frequencies[frequencies.length - 2]

        frequencies.pop()

        let lastIndex = frequencies.length - 1

        for (let j = frequencies.length - 2; j>=0; j--) {
            if (frequencies[j].value < rootNode.value) {
                frequencies[j+1] = frequencies[j]
                lastIndex = j
            } else {
                break
            }
        }

        frequencies[lastIndex] = rootNode

    }

    assignValues(frequencies[0], "", frequencyDict)

    let resStr = ""

    for (let i = 0; i<value.length; i++) {
        resStr += frequencyDict[value.charAt(i)]
    }

    /*
    resArr = new Uint8Array(resStr.length)

    for (let i = 0; i<resStr.length; i++){
        resArr[i] = resStr.charAt(i)
    }

    //return [resStr, frequencies[0]]
    */
   //maybe big int?


    //consoleLog(resStr)
    //consoleLog(resStr.length)

    //consoleLog(convertToBinary(resStr))

    return [...convertToBinary(resStr), frequencyRes]
}

function decode(arr, lastChar, frequencies) {
    frequencies = frequencies.map(val => new Node(val))

    const freqLen = frequencies.length

    for (let i = 0; i<freqLen-1; i++) {
        rootNode = new Node(frequencies[frequencies.length - 1].value + frequencies[frequencies.length - 2].value)
        rootNode.leftNode = frequencies[frequencies.length - 1]
        rootNode.rightNode = frequencies[frequencies.length - 2]

        frequencies.pop()

        let lastIndex = frequencies.length - 1

        for (let j = frequencies.length - 2; j>=0; j--) {
            if (frequencies[j].value < rootNode.value) {
                frequencies[j+1] = frequencies[j]
                lastIndex = j
            } else {
                break
            }
        }

        frequencies[lastIndex] = rootNode

    }

    strRes = ""
    let lastNode = frequencies[0]


    if (!arr.length) {
        arr.length = Object.values(arr).length
    }

    for (let i = 0; i<arr.length; i++) {
        lastBinaryValue = arr[i]
        //consoleLog("LAST BINARY VALUE")
        //consoleLog(lastBinaryValue)
        const operationsArray = new Array(8)
        let binaryIndex = 0
        for (let j = 0; j<8; j++) {
            ////consoleLog(lastBinaryValue)
            if (lastBinaryValue >= Math.pow(2, 7 - j)) {
                if (lastBinaryValue % 2 == 1) {
                    ////consoleLog(binaryIndex)
                    operationsArray[7 - binaryIndex] = true
                } else {
                    operationsArray[7 - binaryIndex] = false
                }

                binaryIndex++

                lastBinaryValue = Math.floor(lastBinaryValue / 2)
            } else {
                operationsArray[j] = false
            }
        }
        ////consoleLog(operationsArray)

        for (let j = 0; j<8; j++) {
            if (operationsArray[j]) {
                ////consoleLog("right")
                lastNode = lastNode.rightNode
                
            } else {
                ////consoleLog("left")
                lastNode = lastNode.leftNode
            }

            if (typeof(lastNode.wholeValue) == "object") {
                strRes += lastNode.wholeValue[0]
                lastNode = frequencies[0]
            }
        }
    }

    for (let i = 0; i<lastChar.length; i++) {
        if (lastChar.charAt(i) == "1") {
            lastNode = lastNode.rightNode
        } else {
            lastNode = lastNode.leftNode
        }

        if (typeof(lastNode.wholeValue) == "object") {
            strRes += lastNode.wholeValue[0]
            lastNode = frequencies[0]
        }
    }

    return strRes
}

/*
strToEncode = 
{
    "squadName": "Super hero squad",
    "homeTown": "Metro City",
    "formed": 2016,
    "secretBase": "Super tower",
    "active": true,
    "members": [
      {
        "name": "Molecule Man",
        "age": 29,
        "secretIdentity": "Dan Jukes",
        "powers": ["Radiation resistance", "Turning tiny", "Radiation blast"]
      },
      {
        "name": "Madame Uppercut",
        "age": 39,
        "secretIdentity": "Jane Wilson",
        "powers": [
          "Million tonne punch",
          "Damage resistance",
          "Superhuman reflexes"
        ]
      },
      {
        "name": "Eternal Flame",
        "age": 1000000,
        "secretIdentity": "Unknown",
        "powers": [
          "Immortality",
          "Heat Immunity",
          "Inferno",
          "Teleportation",
          "Interdimensional travel"
        ]
      }
    ]
}

strToEncode = JSON.stringify(strToEncode)

*/

/*

console.time()
const [encodeRes, lastChar, freqArray] = encode(strToEncode)
console.timeEnd()

//consoleLog(strToEncode.length)
//consoleLog(encodeRes.length)

console.time()
const decoded = JSON.parse(decode(encodeRes, lastChar, freqArray))
console.timeEnd()

//consoleLog(JSON.parse(decode(encodeRes, lastChar, freqArray)))


console.info(
    new Blob([strToEncode]).size,
    new Blob([encode(strToEncode)[0]]).size,
)
*/
/*
printThing(encode("ABACA")[1])

function printThing(thing) {
    //consoleLog(thing)
    //consoleLog(thing.wholeValue)
    if (thing.leftNode) {
        printThing(thing.leftNode)
    }

    if (thing.rightNode) {
        printThing(thing.rightNode)
    }
}

*/


class cacheObject {
    constructor(data, rawData=false) { //rawData is just loading from MKV storage instead of creating the object when it is pulled for the first time
        if (!rawData) {
            this.timeout = Date.now()
            this.data = encode(JSON.stringify(data))
        } else {
            this.timeout = Date.now()
            this.data = data.data
        }
    }
    
    getData() {
        if (Date.now() - this.timeout < CACHE_TIMEOUT) {
            return JSON.parse(decode(...this.data))
        } else {
            return "Cache timed out"
        }
    }
    
    setData(newData) {
        this.timeout = Date.now()
        this.data = encode(JSON.stringify(newData))
    }
    
}
class leaderboardCacheObject extends cacheObject {
    constructor(data, rawData=false) { //rawData is just loading from MKV storage instead of creating the object when it is pulled for the first time
        super(data, rawData)
    
        this.type = data.type //cache for what leaderboard type
        this.position = data.position //ranking (so sorting doesn't have to happen again)
    }
    
    set rawData(encoded_data) {
        this.data = encoded_data.data
        this.timeout = encoded_data.data
    }

}

class aircraftCacheObject extends cacheObject {
    constructor(data, rawData=false) {
        super(data, rawData)
        
        this.registration = data.registration
        this.icao = data.icao
        this.iata = data.iata
        this.viewed = false
    }
 }

class cache {
    
    constructor(size, existingCache, objectType) {
        this.size = size
        this.items = {}

        if (existingCache) {
            for ([i, v] of Object.entries(existingCache)) {
                this.items[i] = new objectType(v, true)
            }
        }
    }

    exportData() {
        exportData = {}

        for ([i, v] of Object.entries(this.items)) {
            exportData[i] = v.rawData
        }
    
        return JSON.stringify(exportData)
    }
}

class aircraftCache extends cache {
    constructor(size=100, existingCache=null) {
        super(size, existingCache, aircraftCacheObject)
    }

    addFlight(flight) {
        const keys = Object.keys(this.items)

        flight.flight_number = flight.fa_flight_id ?? (flight.icao ?? flight.iata)

        if (keys.indexOf(flight.flight_number) != -1) {
            this.items[flight.flight_number].setData(flight)
        } else {
            if (keys.length >= this.size) {
                delete this.items[keys[0]]
            }

            this.items[flight.flight_number] = new aircraftCacheObject(flight)
        }
    }

    setViewed(flight_number) {
        const flight = this.items?.[flight_number]

        if (flight) {
            flight.viewed = true
        }
    }

    retrieveFlight(flight_number) {
        flight_number = flight_number.toUpperCase()
        if (this.items[flight_number]) {
            return [this.items[flight_number].getData()]
        } else {
            const res = []
            for (const v of Object.values(this.items)) {
                if (v.registration == flight_number || v.icao == flight_number || v.iata == flight_number) {
                    const data = v.getData()

                    if (typeof(data) != "string") {
                        res.push(data)
                    }
                }
            }

            res.sort((a, b) => {
                if (new Date(a.departure) < new Date(b.departure)) {
                    return 1
                }

                return -1
            })

            return res
        }
    }

    retrieveMostRecent(num = 1) {
        const mostRecent = new Object()

        mostRecent.flights = Object.values(this.items).filter(e => e.viewed == true).slice(0, num)
        mostRecent.tails = new Array()

        for (const f of Object.values(this.items).map(e => e.registration)) {
            if (mostRecent.tails.length >= num) {break;}

            if (mostRecent.tails.indexOf(f) === -1) {
                mostRecent.tails.push(f)
            }
        }

        return mostRecent
    }
    
    removeItem(key) {
        if (this.items[key]) {
            delete this.items[key]
        } else {
            for (const [k, v] of Object.entries(this.items)) {
                if (v.registration == key || v.icao == key || v.iata == key) {
                    delete this.items[k]
                }
            }
        }
    }
}

class leaderboardCache extends cache {
    constructor(size=300, existingCache=null) {
        super(size, existingCache, leaderboardCacheObject)
    }

    addItem(leaderboardObj) {
        const keys = Object.keys(this.items)

        leaderboardObj.id = leaderboardObj.type + leaderboardObj.position //unique id basically

        if (keys.indexOf(leaderboardObj.id) != -1) {
            this.items[leaderboardObj.id].setData(leaderboardObj)
        } else {
            if (keys.length >= this.size) {
                delete this.items[keys[0]]
            }

            this.items[leaderboardObj.id] = new leaderboardCacheObject(leaderboardObj)    
        }
    }

    retrieveItem(type, pos) {
        return this.items[String(type) + pos]
    }

    removeItem(type, pos) {
        const id = String(type) + pos

        if (this.items[id]) {
            delete this.items[id]

            return true
        }

        return false
    }
}

export {setGlobalCache, getGlobalCache, aircraftCache, leaderboardCache}
