# Film Rehearsal Controller

## Setting up

- Install [Open Stage Control](http://openstagecontrol.ammd.net) if you haven't already

- Launch Open Stage Control

- Configure with these settings:  
  send: **127.0.0.1:53000**  
  osc-port: **53001**  
  load: **controller-view.json**  

- make sure your cues.csv file is in the same directory as the QLab file

- In the **csv-templates** folder there are examples of the two CSV formats that are accepted:
    - Timecode: the time format is based on SMPTE timecode. Included is also metadata for timecode offsets relative to the start of the specific video cues that it addresses.
    - QLab Time: the time format is based on the QLab HH:MM:SS.SS format that QLab uses. This is the same format that shows up when you copy a list of rehearsal load cues from QLab to a spreadsheet. Some spreadsheet manipulation is required. But it is still less work than manually creating, for instance, 150 rehearsal cues manually for the iPad.

## Launching

- Hit play icon in top left of launcher window

- Connect iPad to same network as the QLab machine

- Either scan QR code in launcher window or manually type in URL
