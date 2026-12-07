# Curling Viewer

Measure a frozen end with a Logitech USB webcam in a desktop browser. The viewer runs locally and sends no images to a server.

1. Download this repository, open a terminal in the folder containing `index.html`, and run `python3 -m http.server 8000 --bind 127.0.0.1`. Open http://localhost:8000 in Chrome or Edge.
2. Fix the camera with the whole house visible. Measure a ring radius in centimetres and identify its four intersections with two perpendicular lines through the button. If the rink has no lines, measure and mark those four quarter-turn positions before play.
3. Click **Start camera**, allow camera access, and choose the Logitech from the camera menu. Freeze the frame after all stones stop.
4. Enter the measured radius, then tap the four positions consecutively around that ring. Start anywhere and follow either direction. Use actual marks on the ice; the apparent extremes of the ellipse can be misleading. Straight-above mode retains the two-point centre and ring-edge method. Select red or blue before tapping each stone centre. Results are sorted nearest first. **Undo point** removes the most recently placed mark.
5. With the same fixed camera and resolution, later frames reuse your calibration marks. Uncheck **Reuse marks with fixed camera** before freezing if you move the camera. Save the CSV and marked image before starting another end or closing the tab.

Colour and stone position are operator-marked. Angled mode uses a planar projective transform. Mark the estimated ice-plane position directly beneath each stone centre. Raised handles introduce parallax. Check a separate known distance on the near and far sides before play. Low viewpoints, occlusion and lens distortion reduce accuracy. Use a physical measure for close calls.

## Play a match

This recreational match preset uses six ends, then extra ends while tied. The scorecard stays in this browser after a reload. A frozen image and its marks last until you replace the frame or close the tab.

Mark only stones touching the house, including any biting its outer edge. The team nearest the button scores one point for each stone closer than the other team's nearest. Confirm close measurements physically and enter the skips’ agreed result before recording. Display rounding does not decide the end. For an empty house, calibrate the frame and record a blank end.

**Record end** adds the result to the scoreboard. Expand **Scorecard** to undo the last end or start a fresh match.

## Debug rink

Open **Open debug rink** or visit http://localhost:8000/?debug=1. Choose a scenario and click **Load frame**. In the default angled view, tap the four numbered ring marks in order and then the stone centres to compare your measurements with the listed reference distances, or use **Place reference marks** to exercise scoring and exports at the exact positions. The debug scorecard has separate browser storage.

For an optical test with a real camera, open **Open camera target** on the display you want to film. Point the webcam at the flat house from an angle, freeze it in the viewer, enter the simulated 100 cm radius, and mark dots 1–4 followed by the stone centres. Leave the target visible during capture. The listed centimetres represent the simulated rink.

## Live rink detection

Open **Live rink detection**, press **Start camera**, allow webcam access and select the Logitech. The green contour comes from the current frame. The mask shows colour segmentation. The detector searches outward from red regions for a pale band followed by a blue rim. It needs most of the house in view and assumes this ring colour order. Rim coverage reports supporting directions out of 64. **Try sample frame** runs the same detector on a synthetic angled view. Use the measurement viewer for calibrated distances.

For a physical stone substitute, open **Empty rink target** on the screen, hold the camera fixed and select **Capture empty background** in the live view. Place a coloured tape roll flat against the display and click the coloured material in the video. Yellow shows changed pixels matching that hue and a box marks the largest qualifying blob. Remove the roll to check the box disappears. Recapture the background if the camera, lighting or displayed layout changes. The tape overlay is a debug estimate of the roll centre. The screen target offers simulated stone diameters of 20, 30 and 40 cm.

Mark a stone within 20% of the calibration ring radius to play its team's **Good curl!** animation. This measures the finish position. The celebration is silent, dismissible and has a still version for reduced motion. Select **Preview good curl** in the debug rink to replay it without recording a shot.

## Motion and scoring

**Replay moving shot** shows two red stones and one blue stone. The live view reports movement and waits one second of visual stability before estimating who is lying shot. Keep the camera fixed and the house empty. When the green contour follows the outer ring, tap the button centre once. This captures the empty background and calibrates radial distances using the near and far rim intersections. Set the stone diameter percentage once for your rink. Recalibrate after moving the camera. Four-point manual calibration remains available under Camera setup. For tape, select its team and sample the roll. Use equal-size stones. The detector uses visible colour regions and assumes their centres project to the ice. Objects obscuring each other, camera motion, shadows and raised handles can affect the estimate. Closely spaced and boundary decisions need physical verification.

Under World Curling R12(b–f), at the completion of an end only stones in or touching the house can score. Each stone closer to the tee than any opposition stone earns one point. Skips or vice-skips agree the score. Disputed measures use the nearest part of each stone. If the comparison remains undecidable, a tie for first blanks the end and a tie for additional points leaves only the closer stones counting. The live estimate stays separate from the recorded match total. Record the agreed result in the measurement viewer after the end. [World Curling, 2026 rules, pp. 18–19](https://worldcurling.org/wp-content/uploads/2026/10/Rules-of-Curling-2026.pdf)

**Play debug game** opens a camera-free final-shot scenario. Red enters the house against one blue stone. When the detector sees a settled scoring position, the practice scoreboard awards the end once and plays the good-curl celebration. **Replay practice end** starts again at zero. Practice uses an in-memory scoreboard separate from recorded matches.

After calibrating the live camera, select **Start gameplay** and wait for **Ready for the first delivery**. A moved or newly visible red or blue stone triggers one reaction after a second of stillness. A finish near the button gets **Good curl!**. The scorecard shows who is lying shot. Record the agreed end in the measurement viewer. **Back to setup** keeps your calibration.
