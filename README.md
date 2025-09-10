# Binaural Position Simulator

The Binaural Position Simulator is a web application that allows users to interactively experience spatial audio using the Web Audio API's HRTF (Head-Related Transfer Function).
Users can load an audio or video file and manipulate the positions of the left and right sound sources in a 2D space via drag-and-drop, observing the real-time changes in sound perception.

[Demo site](https://emstoo.github.io/binaural-position-simulator/)

## Features

- **File Loading**: Load and play local audio files (e.g., `.mp3`, `.wav`) or video files (e.g., `.mp4`).
- **Interactive 2D Canvas**: A visual representation of the listener (the head in the center) and two sound sources corresponding to the left ('L') and right ('R') channels.
- **Sound Source Drag-and-Drop**: Use the mouse to drag the 'L' and 'R' sources to move them freely around the listener.
- **Real-time Spatial Audio**: Generates an immersive 3D sound experience by leveraging the Web Audio API's HRTF panning model. Use of headphones is highly recommended.
- **Adjustable Distance Rolloff**: Control the rate at which the sound volume attenuates with distance by selecting "Low," "Medium," or "High" settings.
- **Video Playback Support**: If a video file is loaded, the video can be displayed in the background of the canvas during the audio simulation.
- **Playback Controls**: Includes standard media player functionality such as play, pause, a seek bar, and time-input seeking.
- **Responsive Design**: Adapts to various screen sizes, from desktop to mobile.

## How to Use

1. **Put on headphones.** This is essential to fully experience the binaural audio effect.
2. Click the `Choose File` button to select a stereo audio or video file from your computer.
3. Once the file is loaded, click the play button.
4. Drag the 'L' (left channel) and 'R' (right channel) circles on the canvas with your mouse.
5. As you move the sound sources around the listener's head, closer or farther away, you will notice dynamic changes in how the audio sounds.
6. Toggle the `Distance Rolloff` buttons to experience different rates of sound attenuation over distance.
7. The `Reset Positions` button will return the sound sources to their initial locations.

## Technical Details

This project is built purely with front-end technologies, requiring no special backend or build process.

- **Web Audio API**: The core of all audio processing. It utilizes:
  *   `AudioContext`: Manages the audio graph.
  *   `PannerNode`: Simulates the position of sound in 3D space by setting `panningModel = 'HRTF'`.
  *   `ChannelSplitterNode`: Splits a stereo source into left and right mono channels.
  *   `MediaElementAudioSourceNode` / `BufferSourceNode`: Treats audio/video elements or decoded audio buffers as the sound source.
- **p5.js**: Used for rendering the interactive 2D canvas, handling the animation loop, and managing mouse interactions.
- **HTML5 / CSS3 / JavaScript (ES6+)**: Provides the structure, styling, and overall application logic.
