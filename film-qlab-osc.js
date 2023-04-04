const fs = nativeRequire("fs");
const { parse } = nativeRequire("csv-parse");
const cues_dict = new Map();
var cue_list = {};
var rehearsal_marks;

module.exports = {

    init: function () {
        fs.createReadStream(__dirname + "/cues.csv")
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
            .on('close', function (row) {
                for (let [key, value] of cues_dict) {
                    cue_list[key] = key;
                }
            });
    },



    oscInFilter: function (data) {

        var { address, args, host, port } = data

        if (address === '/cues_file') {

        }

        return { address, args, host, port }

    },

    oscOutFilter: function (data) {

        var { address, args, host, port, clientId } = data

        if (address === '/cue_list') {
            receive('/cues', cue_list);
            rehearsal_marks = cues_dict.get(args[0].value);
            var widgets = {};
            if (rehearsal_marks) {
                for (const rehearsal_mark of rehearsal_marks) {
                    widgets[rehearsal_mark.rehearsal_mark] = rehearsal_mark.rehearsal_mark;
                }
            }

            receive('/rehearsal_marks', widgets);
        }

        var list = {};
        if (address === '/rehearsal_mark_selector') {
            if (rehearsal_marks) {
                for (const rehearsal_mark of rehearsal_marks) {
                    list[rehearsal_mark.rehearsal_mark] = rehearsal_mark.timecode;
                }
            }
            var timecode_str = list[args[0].value];
            var timecode_tuple = timecode_str.split(":");
            var timecode_offset = 3600;

            var time_secs = 
                3600 * parseFloat(timecode_tuple[0]) + 
                + 60 * parseFloat(timecode_tuple[1])
                + parseFloat(timecode_tuple[2])
                + (parseFloat(timecode_tuple[3]) / 25)
                - timecode_offset;
            
            address = "/cue/1/loadAt"
            args[0].type = 'f';
            args[0].value = time_secs;

            console.log(address, args[0].value);

        }

        return { address, args, host, port }
    },

    unload: function () {
        
    },

}