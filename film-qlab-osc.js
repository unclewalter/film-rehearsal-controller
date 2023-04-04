const fs = require("fs");
const { parse } = require("csv-parse");

app.on('open',(data, client)=>{
    fs.createReadStream("./cues.csv")
    .pipe(parse({ delimiter: ",", from_line: 2 }))
    .on("data", function (row) {
        console.log(row);
    })
});

module.exports = {

    init: function(){
        receive('/EDIT')
    },

    

    oscInFilter:function(data){
        // Filter incoming osc messages

        var {address, args, host, port} = data

        if (address === '/cues_file') {

        }

        // do what you want

        // address = string
        // args = array of {value, type} objects
        // host = string
        // port = integer

        // return data if you want the message to be processed
        return {address, args, host, port}

    },

    oscOutFilter:function(data){
        // Filter outgoing osc messages

        var {address, args, host, port, clientId} = data

        // same as oscInFilter

        // return data if you want the message to be and sent
        return {address, args, host, port}
    },

    unload: function(){
        // this will be executed when the custom module is reloaded
    },

}