# Film Rehearsal Controller

## Setting up

- Install [Open Stage Control](http://openstagecontrol.ammd.net) if you haven't already

- Launch Open Stage Control

- Configure with these settings:  
  send: **127.0.0.1:53000**  
  osc-port: **58000**  
  load: **controller-view.json**  

- make sure your cues.csv file is in the same directory as the project

## Launching

- Hit play icon in top left of launcher window

- Connect iPad to same network as the QLab machine

- Either scan QR code in launcher window or manually type in URL

## TODO: 

- Implement `/cues_file` message so that any file can be loaded through the QLab workspace

- Fix issue with webkit browsers (goddamnit, Apple) on iOS that causes scroll overflows to not work.