const fs = nativeRequire("fs");
const { parse } = nativeRequire("csv-parse");
const cues_dict = new Map();


app.on('open',(data, client)=>{
    fs.createReadStream(__dirname+"/cues.csv")
    .pipe(parse({ delimiter: ",", from_line: 2 }))
    .on("data", function (row) {
        cue_name = row[1];
        if (!cues_dict.has(cue_name)) {
            cues_dict.set(row[1], [{
                timecode: row[0],
                rehearsal_mark: row[2]
            }])
        } else {
            dict_existing = cues_dict.get(row[1]);
            dict_existing.push({
                timecode: row[0],
                rehearsal_mark: row[2]
            });
            cues_dict.set(row[1], dict_existing);
        }
    })
    .on('close', function(row) {
        console.log(cues_dict);
    });
});

module.exports = {

    init: function(){
        // receive('/EDIT')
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