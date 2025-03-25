/* Copyright (C) 2025 Kevan Atkins - All Rights Reserved
   Provided "as is" and any express or implied warranties
   including, but not limited to, marchantability, fitness 
   for purpose are disclaimed. Basically if you bork your 
   show with this, it's on you.
*/

const fs = nativeRequire("fs");
const { parse } = nativeRequire("csv-parse");

const cues_map = new Map();
const cue_list = {};
var rehearsal_marks = {};

var frame_rate = 25;
var timecode_offset = 3600;
var current_video_cue = "1";

function TC_string_to_secs(tc_string) {
    const timecode_tuple = tc_string.split(":").map(parseFloat);
    let time_secs =
        3600 * timecode_tuple[0]         // hrs
        + 60 * timecode_tuple[1]         // mins
        + timecode_tuple[2]              // secs
        + timecode_tuple[3] / frame_rate // frames
    return time_secs;
}

function QLab_time_string_to_secs(tc_string) {
    const timecode_tuple = tc_string.split(":").map(parseFloat);
    if (timecode_tuple.length < 3) {
        timecode_tuple.unshift(0);
    }
    if (timecode_tuple.length < 2) {
        timecode_tuple.unshift(0); 
    }
    let time_secs =
        3600 * timecode_tuple[0]         // hrs
        + 60 * timecode_tuple[1]         // mins
        + timecode_tuple[2]              // secs
    return time_secs;
}

function get_CSV(working_dir) {
        const path = working_dir + "/cues.csv";
        console.log("Loading CSV: ", path);
        fs.createReadStream(path)
            .pipe(parse({ delimiter: ",", from_line: 1 }))
            .on("data", function (row) {
                if (!cues_map.has(row[1])) {
                    cues_map.set(row[1], [{
                        timecode: row[0],
                        rehearsal_mark: row[2],
                        video_cue: row[3]
                    }])
                } else {
                    dict_existing = cues_map.get(row[1]);
                    dict_existing.push({
                        timecode: row[0],
                        rehearsal_mark: row[2],
                        video_cue: row[3]
                    });
                    cues_map.set(row[1], dict_existing);
                }
            })
            .on('close', function (row) {
                for (let [key, value] of cues_map) {
                    if (key !== 'cue_name') {
                        cue_list[key] = key;
                    }
                }
                console.log("cues_map:",cues_map);
                
                send("localhost", 53001, "/cues");
            });
}

module.exports = {

    init: function () {
        send("localhost", 53000, "/basePath");;
    },

    oscInFilter: function (data) {
        var { address, args, host, port } = data

        console.log('OSC recv:', address, args);

        if (address === '/set_TC_offset' && args[0].value) {
            timecode_offset = TC_string_to_secs(args[0].value, frame_rate)
            console.log("Setting timecode offset to "+timecode_offset+" secs");
        }

        if (address === '/set_frame_rate' && args[0].value) {
            frame_rate = args[0].value;
            console.log("Setting framerate to "+frame_rate+"fps");
        }

        if (address === '/reply/basePath' && args[0].value) {
            working_dir = JSON.parse(args[0].value).data;
            get_CSV(working_dir);
        }

        if (address === '/reply/cue/'+current_video_cue+'/valuesForKeys'
            && !(JSON.parse(args[0].value).data.isPaused)
            && !(JSON.parse(args[0].value).data.isRunning)
        ) 
        {
            console.log('/reply/cue/'+current_video_cue+'/valuesForKeys');
            setTimeout(() => {
                send('localhost', 53000, '/cue/'+current_video_cue+'/start');       
            }, 50);
            setTimeout(() => {
                send('localhost', 53000, '/pause');       
            }, 100);
        }

        return { address, args, host, port }

    },

    oscOutFilter: function (data) {

        var { address, args, host, port, clientId } = data

        if (address === '/cue_list') {
            receive('/cues', cue_list);
            rehearsal_marks = cues_map.get(args[0].value);
            var rehearsal_mark_display = {};
            if (rehearsal_marks) {
                for (const rehearsal_mark of rehearsal_marks) {
                    rehearsal_mark_display[rehearsal_mark.rehearsal_mark] = rehearsal_mark.rehearsal_mark;
                }
            }

            receive('/rehearsal_marks', rehearsal_mark_display);
        }

        if (address === '/reload') {
            send("localhost", 53000, "/basePath");
        }

        if (address === '/rehearsal_mark_selector' && rehearsal_marks) {

            var rehearsal_mark = rehearsal_marks
                .find(({ rehearsal_mark }) => rehearsal_mark === args[0].value);


            if (current_video_cue != rehearsal_mark.video_cue) {
                send('localhost', 53000, '/cue/'+current_video_cue+'/stop');
            }

            current_video_cue = rehearsal_mark.video_cue;

            address = "/cue/" + rehearsal_mark.video_cue + "/loadAt";
            args[0].type = 'f';
            const cues_metadata = cues_map.get("cue_name")[0];
            if (cues_metadata.timecode === "timecode") {
                args[0].value = TC_string_to_secs(rehearsal_mark.timecode) - timecode_offset;
            }
            
            if (cues_metadata.timecode === "time") {
                args[0].value = QLab_time_string_to_secs(rehearsal_mark.timecode);
            }
            
            send('localhost', 53000, 
                 '/cue/'+current_video_cue+'/valuesForKeys', 
                 '[\"isPaused\"\,\"isRunning\"]');
            console.log(address, args[0].value);

        }

        if (address === "/resume") {
            address = "/cue/"+current_video_cue+"/start"
        }

        if (address === "/pause" || address === "/stop") {
            args = [];
        }

        if (address === "/forward") {
            address = "/cue/"+current_video_cue+"/loadAt/+"
            args[0].type = "f";
            args[0].value = 5.0;
        }

        if (address === "/backward") {
            address = "/cue/"+current_video_cue+"/loadAt/-"
            args[0].type = "f";
            args[0].value = 5.0;
        }

        return { address, args, host, port }
    },

    unload: function () {

    },
}
