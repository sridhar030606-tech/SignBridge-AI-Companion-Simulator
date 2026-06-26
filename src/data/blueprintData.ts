import { DocSection } from "../types";

export const blueprintSections: DocSection[] = [
  {
    id: "1",
    title: "Executive Summary",
    category: "Introduction",
    content: `### Executive Summary

**SignBridge** is a pioneering, production-ready offline-first mobile application designed to bridge the communication gap between the Deaf and Hard-of-Hearing (DHH) community and the hearing population. Utilizing cutting-edge on-device machine learning technologies—specifically **MediaPipe** and **TensorFlow Lite**—SignBridge translates complex American Sign Language (ASL) gestures into readable text in real-time.

#### Key Highlights
- **Architecture**: Purely on-device processing via React Native (C++ JSI Bridge), eliminating the need for cloud infrastructure or internet connectivity.
- **Privacy & Security**: Absolute local containment of video streams; frames are processed strictly in RAM and never stored or transmitted.
- **Database**: Integrated ultra-efficient local SQLite database for history logging and user vocabulary management.
- **NPU GPU Acceleration**: Native TFLite hardware delegates (NNAPI/GPU) to reduce frame inference latency to sub-10ms.
- **Target Ready**: Fully compliant with WCAG 2.2 accessibility standards and suitable as a portfolio showcase, academic MVP, or startup validation prototype.`
  },
  {
    id: "2",
    title: "Problem Statement",
    category: "Introduction",
    content: `### Problem Statement

Over 430 million people worldwide have disabling hearing loss. For many, Sign Language is their primary or sole mode of communication. However, less than 1% of the hearing population understands sign language, creating a profound, daily barrier in critical scenarios:
- **Medical Emergencies**: Inability to communicate symptoms or understand instructions immediately.
- **Financial and Legal Transactions**: Dependence on translators for confidential affairs.
- **Daily Commerce**: Friction in grocery stores, public transit, and casual interactions.

#### Existing Solutions and Limitations
Existing cloud-based translation apps suffer from major bottlenecks:
1. **Network Dependency**: Fail completely in rural areas, subways, or high-density zones with poor internet.
2. **Latency**: Network round-trip times (RTT) for sending live video to a server and back make real-time conversations impossible.
3. **Privacy Risks**: Uploading raw video feeds of face and body poses to cloud servers introduces massive privacy liabilities.
4. **Subscription Costs**: Recurring cloud hosting fees lead to expensive user subscriptions, excluding low-income communities.`
  },
  {
    id: "3",
    title: "Project Objectives",
    category: "Introduction",
    content: `### Project Objectives

To address these communication barriers, SignBridge is engineered around four main pillars:

1. **Sub-100ms Inference Latency**: Achieve real-time, fluid translation by completing hand tracking (MediaPipe) and gesture classification (TFLite) locally under 100ms.
2. **100% Offline Resilience**: Eliminate all external cloud dependencies, enabling fully functional execution in any environment.
3. **Compromise-Free Privacy**: Guarantee absolute user privacy by analyzing video frame buffers in-memory and discarding them immediately.
4. **Intuitive UI & Accessibility**: Provide a high-contrast, tactile, WCAG-compliant design usable by people with varying degrees of visual, motor, and cognitive abilities.`
  },
  {
    id: "4",
    title: "Scope of the Project",
    category: "Scope & Requirements",
    content: `### Scope of the Project

The SignBridge system boundaries are defined as follows:

#### In-Scope Features
- **Hands Tracking**: Continuous multi-hand landmark extraction (21 3D landmarks per hand) at 30 FPS using MediaPipe Hand Landmarker.
- **Alphabet & Static Gesture Recognition**: High-accuracy recognition of standard ASL alphabets (A-Z) and high-frequency static signs (e.g., "Yes", "No", "Thanks").
- **Local History Engine**: Local SQLite persistence with custom indices for translation session logging, tagging, and search.
- **Adaptive Calibration**: Settings to adjust camera orientation, target confidence levels, and model performance states.
- **Accessibility Integration**: Custom screen-reader verbalizations, high-contrast visual themes, and haptic feedback confirmations.

#### Out-of-Scope (Excluded)
- **Text-to-Speech (TTS)**: Direct audio generation (omitted per user constraints).
- **Cloud-Based Databases**: No PostgreSQL, MySQL, or Firebase sync.
- **External API Integrations**: No paid OpenAI, Gemini, or remote translation servers inside the mobile runtime.
- **Continuous Sentence Grammar Translation**: SignBridge translates individual words/phrases; it does not model complex ASL multi-sentence grammar syntax (future phase).`
  },
  {
    id: "5",
    title: "Target Users",
    category: "Scope & Requirements",
    content: `### Target Users

SignBridge serves three primary user personas:

| Persona | Primary Needs | Key Pain Points |
| :--- | :--- | :--- |
| **DHH Individuals** | Independence in daily tasks, clear communication of intent. | Anxiety during encounters with non-signers, lack of private translation services. |
| **Allied Hearing Professionals** | Healthcare workers, retail clerks, bank employees, and emergency responders who need immediate, low-friction intake translation. | High overhead of waiting for official translators, communication errors. |
| **ASL Learners & Families** | Interactive practice tool to verify gesture shapes locally. | No immediate, real-time feedback on hand landmark placements. |`
  },
  {
    id: "6",
    title: "Functional Requirements",
    category: "Scope & Requirements",
    content: `### Functional Requirements (FR)

The system must satisfy the following core functions:

- **FR-1 [Camera Stream Integration]**: The application must gain secure permissions and access the front/rear camera at 1080p, 30 FPS.
- **FR-2 [Landmark Detection]**: Detect and segment up to 2 hands in real-time, generating 21 3D coordinates (X, Y, Z) per hand.
- **FR-3 [Classification Pipeline]**: Process coordinates through the on-device TFLite interpreter and output a translated character/phrase.
- **FR-4 [State Locking / Debouncing]**: Prevent visual flickering by requiring a gesture to remain stable for 4 consecutive frames before registering the translation.
- **FR-5 [SQLite Session Management]**: Allow users to save translated strings into an offline session, search history, clear records, or flag translations.
- **FR-6 [Vocabulary Reference]**: Provide an offline reference list displaying ideal joint geometries for ASL alphabets.`
  },
  {
    id: "7",
    title: "Non-Functional Requirements",
    category: "Scope & Requirements",
    content: `### Non-Functional Requirements (NFR)

To ensure commercial-grade performance, the system is engineered to meet these strict non-functional constraints:

#### Performance & Latency
- **NFR-1**: End-to-end processing (frame capture -> landmark extraction -> TFLite classification -> UI rendering) must execute in **< 100ms** (target: < 45ms with NNAPI/GPU).
- **NFR-2**: Frame rendering rate must sustain at least **24 FPS** to prevent user-interface lag.

#### Portability & Footprint
- **NFR-3**: Total APK package size must not exceed **85 MB** (inclusive of MediaPipe assets and TFLite model weights).
- **NFR-4**: Runtime RAM consumption must stay below **350 MB** on Android devices with 4GB+ RAM.

#### Reliability & Accuracy
- **NFR-5**: Gesture recognition precision must achieve a minimum of **92% Top-1 Accuracy** across verified static ASL alphabet sets.
- **NFR-6**: The system must operate with **100% offline uptime**, relying purely on on-device assets.`
  },
  {
    id: "8",
    title: "System Architecture",
    category: "Architecture",
    content: `### System Architecture

The SignBridge architecture is designed to bypass the performance bottlenecks of the standard React Native (RN) asynchronous JSON bridge. It utilizes **React Native JSI (JavaScript Interface)** to bind high-speed C++ modules directly to the JavaScript runtime.

#### Architecture Layers
1. **Presentation Layer (React Native / JS)**: Clean responsive UI written in TypeScript. Handles screen transitions, SQLite state displays, and local calibration.
2. **Native Bridging Layer (JSI / C++)**: Orchestrates direct C++ memory mappings. Receives image frames, coordinates landmark streams, and transfers them to JS memory instantly without serializing.
3. **Execution Engines (C++ / JNI)**:
   - **MediaPipe Hands C++**: Handles low-level OpenGLES frame capture and hardware-accelerated joint extraction.
   - **TFLite C++ Runtime**: Interprets the quantized landmark classifier utilizing Android **NNAPI (Neural Network API)** or GPU delegates.
   - **SQLite Native Driver**: Connects to the device's standard local SQLite storage with Write-Ahead Logging (WAL) enabled.`
  },
  {
    id: "9",
    title: "High-Level Architecture Diagram",
    category: "Architecture",
    content: `### High-Level Architecture Diagram

This diagram outlines how data moves entirely on-device from the physical Camera sensor up to the React Native UI.

\`\`\`
+---------------------------------------------------------------------------------+
|                                 ANDROID DEVICE                                  |
|                                                                                 |
|  +--------------------+      MediaPipe Hands       +-------------------------+  |
|  |   Camera Sensor    | ===> [GPU/OpenGLES] =====> | 21 Hand Landmarks (XYZ) |  |
|  +--------------------+                            +-------------------------+  |
|           || Frame Buffers                                     ||               |
|           \\/                                                    \\/               |
|  +--------------------------------------------+    +-------------------------+  |
|  |     C++ JSI Bridge / JNI Wrapper Core      |    | TFLite Inference Engine |  |
|  +--------------------------------------------+    +-------------------------+  |
|           ||                                                   ||               |
|           || Synchronous C++ Calls                             || Class Label   |
|           \\/                                                   \\/               |
|  +---------------------------------------------------------------------------+  |
|  |                         React Native JS Runtime                           |  |
|  |                                                                           |  |
|  |   +-----------------------+     State Sync     +-----------------------+  |  |
|  |   |    UI Render Thread   | <================> |  SQLite Offline Logs  |  |  |
|  |   +-----------------------+                    +-----------------------+  |  |
|  +---------------------------------------------------------------------------+  |
+---------------------------------------------------------------------------------+
\`\`\``
  },
  {
    id: "10",
    title: "Low-Level Architecture Diagram",
    category: "Architecture",
    content: `### Low-Level Architecture Diagram

The frame processor operates on a background thread utilizing Android's CameraX and custom JSI C++ pointers.

\`\`\`
CameraX Buffer Event (30 FPS)
   |
   +---> [JNI] -> Acquire Image Pointer (YUV_420_888)
   |
   +---> [MediaPipe C++] -> Convert YUV to RGB Texture on GPU
   |        |
   |        +---> GPU landmark regression (HandLandmarkSubgraph)
   |        |
   |        \\/
   |     Normalized Coordinates [21 Joints x 3 Axes (XYZ) = 63 Floats]
   |
   +---> [TFLite C++] -> Coordinate Post-processing (Zero-centering & Scaling)
   |        |
   |        +---> Feed to quantized TFLite Model (.tflite, 1.2MB)
   |        |
   |        \\/
   |     Gesture Classification probabilities (Softmax)
   |
   +---> [C++ JSI] -> Synchronous trigger to JS thread
            |
            \\/
       React Context updates -> Trigger UI changes + Save to SQLite
\`\`\``
  },
  {
    id: "11",
    title: "Complete React Native Folder Structure",
    category: "Structure & Setup",
    content: `### React Native Project Structure

Below is the production-ready directory setup for the offline SignBridge app:

\`\`\`
signbridge/
├── android/                  # Android Native Java/C++ Source
│   ├── app/
│   │   ├── src/main/
│   │   │   ├── cpp/          # Custom C++ JSI bindings & MediaPipe wrapper
│   │   │   │   ├── CMakeLists.txt
│   │   │   │   ├── signbridge-jsi.cpp
│   │   │   │   └── signbridge-jsi.h
│   │   │   ├── assets/       # Models and MediaPipe config binaries
│   │   │   │   ├── hand_landmarker.task
│   │   │   │   └── sign_classifier_quant.tflite
│   │   │   └── java/com/signbridge/
│   │   │       ├── JsiPackage.java
│   │   │       └── FrameProcessorPlugin.java
│   └── build.gradle
├── src/                      # TypeScript JS Runtime
│   ├── components/           # Reusable UI Elements
│   │   ├── CameraView.tsx    # Live camera view wrapper
│   │   ├── HistoryCard.tsx   # Display SQL search logs
│   │   └── LandmarkOverlay.tsx # SVG skeletal overlay
│   ├── database/             # SQLite Configuration
│   │   ├── schema.ts         # Table declarations
│   │   └── db.ts             # Connection & WAL activation
│   ├── models/               # TFLite JS interfaces
│   │   └── interpreter.ts
│   ├── screens/              # UI Screen Components
│   │   ├── HomeScreen.tsx
│   │   ├── TranslateScreen.tsx
│   │   ├── HistoryScreen.tsx
│   │   └── SettingsScreen.tsx
│   ├── types/                # TS Interfaces
│   │   └── index.ts
│   ├── utils/                # Geometrical math utils
│   │   └── landmarkUtils.ts
│   └── App.tsx               # Root entry point
├── package.json
└── tsconfig.json
\`\`\``
  },
  {
    id: "12",
    title: "Complete SQLite Database Design",
    category: "Data Design",
    content: `### SQLite Database Design

To support rapid, offline histories and caching, we utilize a local SQLite file. We execute on-boot configurations to maximize transactional speed.

#### Database Configurations (PRAGMA)
\`\`\`sql
PRAGMA journal_mode = WAL;          -- Enable Write-Ahead Logging
PRAGMA synchronous = NORMAL;         -- Optimize storage commits for speed
PRAGMA foreign_keys = ON;            -- Enforce referential integrity
\`\`\`

#### SQL Schema Declarations

\`\`\`sql
-- Session Master Table
CREATE TABLE IF NOT EXISTS translation_sessions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    session_name TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Translation Log Table
CREATE TABLE IF NOT EXISTS translation_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    session_id INTEGER,
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
    raw_gesture TEXT NOT NULL,
    translated_text TEXT NOT NULL,
    confidence REAL CHECK(confidence >= 0.0 AND confidence <= 1.0),
    latency_ms INTEGER NOT NULL,
    is_saved INTEGER DEFAULT 0 CHECK(is_saved IN (0,1)),
    FOREIGN KEY(session_id) REFERENCES translation_sessions(id) ON DELETE CASCADE
);

-- Vocabulary Dictionary
CREATE TABLE IF NOT EXISTS dictionary_cache (
    word TEXT PRIMARY KEY,
    category TEXT NOT NULL,
    ideal_landmark_blob BLOB NOT NULL, -- Binary float array [63 floats]
    difficulty TEXT CHECK(difficulty IN ('Easy', 'Medium', 'Hard'))
);

-- Database Performance Indexes
CREATE INDEX IF NOT EXISTS idx_logs_session ON translation_logs(session_id);
CREATE INDEX IF NOT EXISTS idx_logs_timestamp ON translation_logs(timestamp);
CREATE INDEX IF NOT EXISTS idx_logs_saved ON translation_logs(is_saved);
\`\`\``
  },
  {
    id: "13",
    title: "Entity Relationship Diagram",
    category: "Data Design",
    content: `### Entity Relationship Diagram (ERD)

The relational structure is lightweight and strictly modeled for local integrity.

\`\`\`
+-----------------------------+
|    translation_sessions     |
+-----------------------------+
| PK | id           : INTEGER | <---+
|    | session_name : TEXT    |     |
|    | created_at   : DATETIME|     |
+-----------------------------+     |
                                    | 1:N Relation
+-----------------------------+     |
|      translation_logs       |     |
+-----------------------------+     |
| PK | id              : INT  |     |
| FK | session_id      : INT  | ----+
|    | timestamp       : DATE |
|    | raw_gesture     : TEXT |
|    | translated_text : TEXT |
|    | confidence      : REAL |
|    | latency_ms      : INT  |
|    | is_saved        : INT  |
+-----------------------------+

+-----------------------------+
|      dictionary_cache       |
+-----------------------------+
| PK | word            : TEXT |
|    | category        : TEXT |
|    | ideal_land_blob : BLOB |
|    | difficulty      : TEXT |
+-----------------------------+
\`\`\``
  },
  {
    id: "14",
    title: "Use Case Diagram",
    category: "Data Design",
    content: `### Use Case Diagram

This diagram displays how various personas interact with the offline features of SignBridge.

\`\`\`
                +---------------------------------------+
                |           SignBridge Mobile           |
                |                                       |
  +--------+    |      ( Translate ASL Gestures ) <---+ |
  |  Deaf  | --->|                    ^               | |
  | User   |    |                    | extends       | |
  +--------+    |          ( Visualize Landmarks ) ---+ |
      |         |                                       |
      |         |      ( Manage Session History )       |
      +--------+|                   |                   |
                |                   v                   |
                |       ( Save/Delete Logs )            |
                |                                       |
  +--------+    |                                       |
  | Hearing| --->|      ( Lookup Word Dictionary )       |
  | Ally   |    |                                       |
  +--------+    |      ( Calibrate Tracking Limits )    |
                +---------------------------------------+
\`\`\``
  },
  {
    id: "15",
    title: "Activity Diagram",
    category: "Workflows",
    content: `### Activity Diagram: Real-Time Translation Loop

The activity flow representing continuous image extraction and output.

\`\`\`
[Start App] ===> [Grant Camera Permission?]
                     ||             ||
                     || No          || Yes
                     \\/             \\/
             [Display Warn UI]   [Initialize CameraX]
                     ||             ||
                     \\/             \\/
                [Stop Loop]     [Buffer Frame] <------------+
                                    ||                      |
                                    \\/                      |
                             [Detect Hands?]                |
                                ||        ||                |
                             No ||        || Yes            |
                                \\/        \\/                |
                         [Reset UI]   [Extract Coordinates]  |
                                          ||                |
                                          \\/                |
                                      [TFLite Predict]      |
                                          ||                |
                                          \\/                |
                                      [Stable Gesture?]     |
                                        ||        ||        |
                                     No ||        || Yes    |
                                        \\/        \\/        |
                                  [Skip Frame]  [Display Text]
                                        ||        ||        |
                                        \\/        \\/        |
                                        +=========+=========+
\`\`\``
  },
  {
    id: "16",
    title: "Sequence Diagram",
    category: "Workflows",
    content: `### Sequence Diagram: Synchronous Frame Processor

Detailed message passing sequence from Hardware up to JS State Management.

\`\`\`
+--------+     +-------------+     +-------------+     +------------+     +--------+
| Camera |     | FramePlugin |     | MediaPipe   |     | TFLite     |     | RN JS  |
+--------+     +-------------+     +-------------+     +------------+     +--------+
    |                 |                   |                   |                |
    |--YUV Buffer---->|                   |                   |                |
    |                 |--Get Landmarks--->|                   |                |
    |                 |                   |--Regress Pose---->|                |
    |                 |                   |<--63 Floats-------|                |
    |                 |                                       |                |
    |                 |--Run Inference (63 Floats)----------->|                |
    |                 |                                       |--Classify----->|
    |                 |<--Label & Confidence------------------|                |
    |                 |                                                        |
    |                 |--Direct JSI Trigger (Label, Conf)--------------------->|
    |                 |                                                        |--Update State
    |                 |                                                        |--Save SQLite
    |                 |<-------------------------------------------------------|
\`\`\``
  },
  {
    id: "17",
    title: "Data Flow Diagram",
    category: "Workflows",
    content: `### Data Flow Diagram (DFD)

#### Level 0: Context Diagram
\`\`\`
+-------------+      Raw Frame Buffers      +---------------+      Display Label      +-------------+
| Camera/User | ==========================> |  SignBridge   | ======================> | Screen UI / |
|   Hardware  | <========================== | Mobile System | <====================== | Local Users |
+-------------+     Haptic Vibration Sync   +---------------+   Tactile Operations    +-------------+
\`\`\`

#### Level 1: Key Subsystems
\`\`\`
+--------+   Frame   +---------------+   Landmarks   +---------------+   Labels   +-----------+
| Camera | ========> |  MediaPipe    | ============> |  TFLite       | =========> |  Debounce |
| Sensor |           |  JNI Wrapper  |               |  Interpreter  |            |  Manager  |
+--------+           +---------------+               +---------------+            +-----------+
                                                                                       ||
                                                                                       || Verified
                                                                                       \\/
+--------+           +---------------+               +---------------+             +---------+
| Screen | <======== |  React State  | <============ | SQLite Logs   | <========== | Log/Save|
| Render |           |  Coordinator  |               | Engine (WAL)  |             | trigger |
+--------+           +---------------+               +---------------+             +---------+
\`\`\`

#### Level 2: SQLite Write Transaction
\`\`\`
[Trigger Save] ===> [Serialize Label/Metadata] ===> [Check WAL Available]
                                                             ||
                                                             \\/
[Write Log Record] <=== [Write Header Log] <=== [Acquire Thread Connection]
      ||
      \\/
[Broadcast Update to React State] ===> [Re-render Search Logs Screen]
\`\`\``
  },
  {
    id: "18",
    title: "Mobile Screen Flow",
    category: "Design & UX",
    content: `### Mobile Screen Flow

The application features an elegant, low-depth screen hierarchy to support quick, stress-free interactions:

1. **Dashboard (Home)**: Displays the overall stats (total offline translations saved, daily active streaks, system performance indicators) and provides an immediate floating launch button for real-time translation.
2. **Real-Time Translation Camera**: Immersive screen containing the camera preview, animated skeletal SVG joints overlay, translation bar, locked confidence metrics, and secondary control bar (pause translation, trigger haptic on detection, clear current phrase).
3. **Session History Reader**: Database explorer listing past logs categorized by session folders. Supports full text search, filter by confidence levels, and deletion.
4. **Vocabulary Lookup**: Illustrated directory showcasing necessary skeletal point alignments for ASL practice.
5. **System Calibration**: Slider controls to adjust:
   - **Minimum Landmark Confidence**: Avoid phantom hand tracking.
   - **TFLite Execution Delegate**: Choose between CPU (safe), NNAPI (Android default), or GPU.
   - **Stabilization Frame Threshold**: Adjust debouncing requirements.`
  },
  {
    id: "19",
    title: "UI/UX Design Guidelines",
    category: "Design & UX",
    content: `### UI/UX Design Guidelines

To optimize the system for high-stress scenarios (e.g., medical intake or transit navigation), the interface follows strict ergonomic and physical layout guidelines:

- **Thumb-Zone Layout**: All primary action buttons (Start/Stop Camera, Save Session, Delete Logs) are located within the lower 35% of the mobile screen.
- **Visual Stability**: Avoid micro-animations that displace UI layout elements during sudden tracking changes. Use a fixed-height display bar with a fluid fade-in text transition.
- **High Visual Contrast**: Maintain a color contrast ratio of at least 4.5:1 (WCAG AA) on text blocks and at least 3:1 on active interactive icons.
- **Skeletal Calibration**: Overlay bones must use a distinct, glowing neon-cyan line color to remain clearly visible over diverse backgrounds (dark skin tones, clothing, varied lightning).`
  },
  {
    id: "20",
    title: "Color Palette Recommendations",
    category: "Design & UX",
    content: `### Color Palette Recommendations

To ensure modern aesthetics and high-contrast accessibility compliance, SignBridge uses the following visual scheme:

| Color Token | Hex Code | Purpose | contrast Ratio |
| :--- | :--- | :--- | :--- |
| **Dark Slate (Primary Background)** | \`#0F172A\` | General screen body and terminal windows. | N/A |
| **Off-White (Body Text)** | \`#F8FAFC\` | High-readability titles and descriptors. | 18.2:1 against Dark Slate |
| **Cool Gray (Secondary Details)** | \`#94A3B8\` | Database metadata, timestamps, and captions. | 4.8:1 against Dark Slate |
| **Electric Cyan (Skeletal Overlay)** | \`#06B6D4\` | MediaPipe joint points, dynamic bounding boxes. | 3.5:1 against Dark Slate |
| **Alert Amber (Warning/Calibration)** | \`#F59E0B\` | Unstable tracking warnings, battery warnings. | 4.2:1 against Dark Slate |`
  },
  {
    id: "21",
    title: "Accessibility Compliance Guidelines",
    category: "Design & UX",
    content: `### Accessibility Compliance Guidelines (WCAG 2.2)

SignBridge is engineered to accommodate DHH users who may also have overlapping physical or visual impairments:

- **Screen Reader Navigation (TalkBack)**: Every button, toggle, and view contains custom, explicit semantic labels.
  - *Example*: \`accessibilityLabel="Start translation feed" accessibilityHint="Launches camera and processes hand gestures in real-time"\`.
- **Dynamic Font Scaling**: All UI text nodes use scalable units (\`dp\` or \`sp\` instead of absolute pixels) to gracefully scale if a user increases font configurations in system settings.
- **No-Color Dependencies**: Colors are never used as the exclusive medium of transmitting information.
  - *Example*: Unstable hand coordinates are accompanied by an amber alert card AND an explanatory tracking icon (warning triangle).
- **Haptic Confirmations**: Successful translation changes emit a distinct, short, low-vibration pattern via the device's linear resonant actuator (Haptic Engine) to notify the user without requiring constant visual focus.`
  },
  {
    id: "22",
    title: "Security Considerations",
    category: "Security & Privacy",
    content: `### Security Considerations

Since SignBridge processes real-time camera imagery, we enforce commercial-grade, hardware-enforced isolation practices:

1. **In-Memory Frame Isolation**: Camera raw data is stored in native volatile memory (RAM buffers) only during inference duration. No physical frame file is ever written to storage or cache directory.
2. **Local SQL Sandboxing**: The database uses Android's default file system isolation—meaning the SQLite file (\`signbridge.db\`) is private to the application UID and completely inaccessible to other installed applications.
3. **No External Libraries in Core Execution**: No third-party network wrappers, analytics telemetry tools (e.g. Firebase Crashlytics), or remote sync services are compiled, preventing any vector for data injection or exfiltration.`
  },
  {
    id: "23",
    title: "Privacy Compliance Requirements",
    category: "Security & Privacy",
    content: `### Privacy Compliance Requirements (COPPA / GDPR / CCPA)

Because SignBridge processes facial and anatomical gestures on device, compliance is achieved entirely by architectural omission:

- **GDPR Article 9 Compliance (Biometric Data Processing)**: SignBridge is entirely exempt from consent requirements for data transmission because no biometrics ever leave the user's hand. Data is processed locally in temporary memory, which complies with GDPR's definition of "purely personal or household activity."
- **Children's Privacy (COPPA Compliance)**: There is zero collection of location, identifiers, or voice. SignBridge is 100% compliant and safe for pediatric usage in classrooms and family circles.
- **Data Erasure**: A prominent "Wipe Local History" option in Settings executes a cascading SQL delete across all tables, immediately releasing all sector memory.`
  },
  {
    id: "24",
    title: "Camera Permission Handling Strategy",
    category: "Security & Privacy",
    content: `### Camera Permission Handling Strategy

To prevent application crashes and maintain a smooth user onboarding flow, we implement a strict state machine to request, verify, and recover from camera permission rejections:

\`\`\`
[Initial Launch] ===> [Check Android Permission Manifest]
                             ||
                 +===========+===========+
                 ||                      ||
                 \\/ Already Granted      \\/ Not Determined
         [Boot Camera]           [Show Custom Explain Dialog]
                                         ||
                                         \\/
                                [Trigger System Dialog]
                                         ||
                         +===============+===============+
                         ||                              ||
                         \\/ User Approved                \\/ User Denied
                 [Boot Camera]                   [Render Offline Block Page]
                                                         ||
                                                         \\/
                                                 [Offer Direct Settings Link]
\`\`\``
  },
  {
    id: "25",
    title: "TensorFlow Lite Model Architecture",
    category: "AI & Inference",
    content: `### TensorFlow Lite Model Architecture

The SignLanguage classification engine processes dynamic temporal changes in joint placements.

#### Model Parameters
- **Input Dimension**: \`[1, 30, 63]\` (1 Sequence, 30 contiguous frames, 21 joints * 3 dimensions [X,Y,Z])
- **Network Architecture**: 
  - **Bi-LSTM Layer**: 128 hidden units. Extracts temporal sequences of joint trajectory pathways.
  - **Dropout Layer**: Rate of 0.3 to prevent coordinate overfitting.
  - **Dense Layer**: 64 activation units, ReLU function.
  - **Output (Dense Layer)**: Softmax distribution containing probabilities for target labels.
- **Model Footprint**: Quantized using FP16 to compress total model size to **1.4 MB**, ensuring instant loading on cold boot.`
  },
  {
    id: "26",
    title: "MediaPipe Integration Flow",
    category: "AI & Inference",
    content: `### MediaPipe Integration Flow

MediaPipe's hand tracking operates using two primary native subgraphs:
1. **Palm Detection Model (PalmDetector)**: Inspects the complete frame to isolate hand bounding boxes.
2. **Hand Landmark Model (HandLandmarker)**: Operates only within the isolated palm bounding box, mapping 21 specific 3D keypoint coordinates.

#### Native Integration Pathway
- We compile the MediaPipe binary (\`.so\` format) within the Android JNI structure.
- The React Native Frame Processor acquires frame memory pointers via **react-native-vision-camera**.
- A custom C++ JSI function forwards these memory addresses to the MediaPipe coordinate pipeline directly in RAM, bypassing native Java runtime garbage collection.`
  },
  {
    id: "27",
    title: "Gesture Recognition Pipeline",
    category: "AI & Inference",
    content: `### Gesture Recognition Pipeline

To translate raw video frames into stable on-screen letters, the data passes through three discrete, isolated pipeline components:

\`\`\`
+------------------+     Convert Raw Bytes     +------------------+
| Camera Frame (Y) | =========================> | MediaPipe C++    |
+------------------+                            +------------------+
                                                         ||
                                                         \\/ 21 Normalized Points
+------------------+     Apply Coordinates      +------------------+
| TFLite Classify  | <========================= | Zero-centering & |
|  [Softmax Prob]  |                            | Scaling (XYZ)    |
+------------------+                            +------------------+
         ||
         \\/ Label Prob > Threshold (e.g., 0.85)
+------------------+     4 Stable Frames?       +------------------+
| Debounce Manager | =========================> | Render Output to |
+------------------+                            | State / UI Log   |
                                                +------------------+
\`\`\``
  },
  {
    id: "28",
    title: "Dataset Requirements",
    category: "AI & Inference",
    content: `### Dataset Requirements

Training a highly resilient model that functions across diverse backgrounds and users requires a rigorous dataset specification:

- **Vocabulary Set**: Complete ASL A-Z alphabet and high-frequency phrases ("Yes", "No", "Thanks", "Hello").
- **Participant Demographics**: Hand shape and coordinate samples collected from at least 150 unique individuals spanning varied ages, skin tones, and left/right hand usage.
- **Capture Scenarios**: Key points must be recorded under five distinct lighting profiles (direct sunlight, indoor fluorescent, low-light candle, high-backlight, shadow) and three angles (+/- 45 degrees pitch/yaw) to guarantee coordinate normalization robustness.`
  },
  {
    id: "29",
    title: "Model Training Strategy",
    category: "AI & Inference",
    content: `### Model Training Strategy

To train a robust spatial-temporal sign classifier, we run a pipeline that translates video datasets into normalized landmark frames:

1. **Pre-processing Landmark Extraction**: Feed standard video datasets through the MediaPipe landmark generator and save coordinate outputs as flat NumPy files (\`.npy\`).
2. **Data Augmentation**: Transform coordinate maps in RAM during training loops:
   - **Scale Modification**: Apply scale variations (+/- 10%) to coordinates to simulate users holding the device at different distances.
   - **Rotation**: Rotate coordinate planes up to +/- 15 degrees to model variable wrist orientation.
   - **Jitter**: Inject slight Gaussian noise (\`stddev = 0.01\`) into joint positions to simulate hand tremors.
3. **Training Execution**: Run TensorFlow with Adam Optimizer, a variable learning rate starting at 0.001 with custom decay, utilizing Categorical Cross-Entropy loss.`
  },
  {
    id: "30",
    title: "Model Evaluation Metrics",
    category: "AI & Inference",
    content: `### Model Evaluation Metrics

Our models are scrutinized using standard classification indicators. We enforce strict targets to ensure the real-world utility of SignBridge:

- **Overall Accuracy**: We target **>94% Top-1 Accuracy** across our test dataset partition.
- **F1-Score**: Must achieve **>0.93** across all classes, indicating robust precision and recall balance even for visually similar gestures (e.g., distinguishing between letters "M" and "N").
- **Confusion Matrix Validation**: Any class pairing showing a collision rate above 5% (e.g., "A" classified as "S") triggers targeted data augmentation for those specific sign shapes.`
  },
  {
    id: "31",
    title: "Testing Strategy",
    category: "Quality Assurance",
    content: `### Testing Strategy

SignBridge utilizes a pyramid testing strategy tailored for on-device ML applications:

\`\`\`
       /\\
      /  \\      [E2E Interface Integration] -> Real webcam runs (Manual / Playwright)
     /====\\
    /      \\    [Inference Benchmarks] -> Benchmark latency under thermal throttling
   /========\\
  /          \\  [Unit & Integration Tests] -> Verify JSI, SQL, and math transformations
 /____________\\
\`\`\``
  },
  {
    id: "32",
    title: "Unit Testing Plan",
    category: "Quality Assurance",
    content: `### Unit Testing Plan

Our unit testing framework is designed to validate logical modular operations without booting physical camera pipelines.

- **SQLite Database Integrity (Jest + sqlite3 mock)**:
  - Verify that executing a save query returns valid incremental row IDs.
  - Assert that foreign keys cascade correctly (deleting a session must wipe all associated logs).
- **Coordinate Math Utilities (Jest)**:
  - Assert that normalizing landmarks centered around wrist index returns a relative coordinate of (0,0,0) for wrist joint.
  - Verify that the zero-scaling function behaves linearly when landmarks are scaled by arbitrary scale constants.`
  },
  {
    id: "33",
    title: "Integration Testing Plan",
    category: "Quality Assurance",
    content: `### Integration Testing Plan

Integration tests verify data transitions across physical layers and the native-to-JS boundary:

- **JS-to-SQLite Bridge**: Verify that updating the React Native state instantly dispatches the write query to SQLite and retrieves updated history on the next screen render.
- **MediaPipe to TFLite Pipeline**: Feed dummy static coordinate arrays into the C++ TFLite engine and assert that classification predictions match predefined target probabilities.
- **Camera Frame Processor Registration**: Assert that registering the frame processor plugin with react-native-vision-camera returns a valid, active native frame handler.`
  },
  {
    id: "34",
    title: "Performance Testing Plan",
    category: "Quality Assurance",
    content: `### Performance Testing Plan

Performance testing evaluates system resource constraints during high-demand continuous execution:

- **Inference Latency Assessment**: Record coordinate processing durations across diverse device profiles (low-end Quad-Core, mid-end Octa-Core, and high-end Tensor-equipped phones).
- **Thermal Footprint Profiling**: Continuous camera execution for 45 minutes inside a temperature-controlled environment. Monitor CPU/GPU temperature throttles and verify translation output frequency does not drop below 18 FPS.
- **Battery Drainage Benchmarking**: Assert that energy utilization does not exceed 12% total battery capacity per hour of active camera operation.`
  },
  {
    id: "35",
    title: "Risk Analysis",
    category: "Quality Assurance",
    content: `### Risk Analysis

We identify three critical technical risks and document robust on-device mitigation actions:

| Risk Identified | impact | Probability | Mitigation Strategy |
| :--- | :--- | :--- | :--- |
| **GPU / NNAPI Native Crash** | Critical | Low | Fall back dynamically to high-performance CPU interpreter threading with Neon instruction set. |
| **Severe Thermal Throttling** | Medium | High | Dynamically throttle input image downscaling (e.g. from 30 FPS input processing to 15 FPS) when battery temperature exceeds 42°C. |
| **Low-light tracking failures** | High | Medium | Execute real-time frame histogram evaluations. Render a quiet warning card to notify the user of poor lighting conditions. |`
  },
  {
    id: "36",
    title: "Error Handling Strategy",
    category: "Engineering Practices",
    content: `### Error Handling Strategy

SignBridge utilizes a layered try-catch architecture that isolates native failures from disrupting the overall React Native UI:

- **Camera Error Recovery**: If CameraX crashes due to background system takeover, the frame plugin dispatches a global error signal to React UI, showing a "Camera Paused - Tap to Resume" action.
- **TFLite Interpreter Allocation Handlers**: If allocated native memory allocations fail during GPU boot, JNI captures the error code, releases the GPU context, and invokes fallback CPU allocation.
- **SQLite Lock Errors**: If transaction write locks fail due to overlapping background tasks, the system queues SQL executions in JS memory and retries writing with exponential back-off.`
  },
  {
    id: "37",
    title: "Logging Strategy",
    category: "Engineering Practices",
    content: `### Logging Strategy

To comply with our strict privacy requirements, logging is completely isolated within the local device storage:

- **Development Build**: Compile with a native debugger logger forwarding JNI traces to Android **LogCat** with complete telemetry detail.
- **Production Build**: Strictly deactivate all standard \`console.log\` statements and strip JNI debug messages.
- **Local Diagnostics Window**: Users can optionally export a plain-text debugging file detailing local execution times, SQLite transaction speeds, and coordinate errors. This file never contains raw image arrays.`
  },
  {
    id: "38",
    title: "Deployment Strategy",
    category: "Operations",
    content: `### Deployment Strategy

SignBridge utilizes a modern, automated build pipeline utilizing Gradle configurations optimized for Android devices:

- **Architecture Splitting**: Set up Gradle split packaging to produce architecture-specific APKs:
  - \`arm64-v8a\` (Standard modern Android devices)
  - \`armeabi-v7a\` (Older budget devices)
  - Split APKs contain only the respective native MediaPipe and TFLite binaries, reducing downloaded file sizes by up to 60%.
- **Google Play Feature Delivery**: The massive MediaPipe model assets can optionally be downloaded post-install via Dynamic Asset Delivery to minimize the initial Play Store footprint.`
  },
  {
    id: "39",
    title: "APK Build Process",
    category: "Operations",
    content: `### APK Build Process

The local compilation workflow executes using standard Android SDK tools:

1. **Native Compilation**: Compile the C++ JSI binding and MediaPipe wrapper files using **CMake** and **NDK (Native Development Kit) r25+**.
2. **Resource Compression**: Bundle and compress TFLite models and task files into the Android \`assets\` directory.
3. **ProGuard Minification**: Enable code shrinking and obfuscation to eliminate dead dependencies and reduce file size:
   \`\`\`proguard
   -keep class com.google.mediapipe.** { *; }
   -keep class org.tensorflow.lite.** { *; }
   -keep class androidx.camera.core.** { *; }
   \`\`\``
  },
  {
    id: "40",
    title: "Release Management Plan",
    category: "Operations",
    content: `### Release Management Plan

We implement a safe, highly controlled rollout pattern:

- **Internal Alpha Testing**: Distributed to ASL advisors and QA specialists via Google Play Internal Sharing.
- **Staged Rollouts**: Release production updates to the public incrementally to monitor performance:
  - Day 1: 1% rollout to capture any hardware-specific native crash trends.
  - Day 3: 10% rollout.
  - Day 5: 50% rollout.
  - Day 7: 100% rollout.
- **Hotfix Procedure**: Immediate release block bypass for critical native crashes, distributing fixes within 12 hours.`
  },
  {
    id: "41",
    title: "Maintenance Plan",
    category: "Operations",
    content: `### Maintenance Plan

To guarantee long-term operational excellence, our ongoing maintenance plan coordinates tasks on three distinct schedules:

- **Monthly**: Review Android SDK security advisories and update underlying platform libraries (e.g., CameraX, SQLite native drivers).
- **Quarterly**: Re-evaluate TFLite gesture classification accuracy against fresh coordinate samples submitted via our opt-in offline calibration portal.
- **Bi-annually**: Update MediaPipe model weights to capture the latest performance improvements compiled by the Google Open Source team.`
  },
  {
    id: "42",
    title: "Future Enhancements",
    category: "Operations",
    content: `### Future Enhancements

We identify three high-priority research vectors for subsequent product updates:

1. **ASL Sentence Grammar Reconstruction**: Incorporate an on-device Recurrent Neural Network (RNN) or a tiny Transformer model to translate word sequences into grammatical ASL sentences.
2. **Wearable Integration**: Synchronize tracking coordinates with smartwatches containing dual-axis IMU sensors to translate signs even when the device camera is hidden or obstructed.
3. **Facial Expression Analysis**: Integrate facial landmark regression to classify grammatical facial features, as expressions are vital semantic elements of ASL.`
  },
  {
    id: "43",
    title: "Agile Sprint Plan (8 Weeks)",
    category: "Project Management",
    content: `### Agile Sprint Plan (8 Weeks)

The engineering roadmap is organized into 4 logical bi-weekly sprints:

#### Sprint 1: Architecture & SQLite Core (Weeks 1-2)
- Set up React Native template with TypeScript.
- Establish CMake native directory and JNI boilerplate.
- Initialize SQLite schema with WAL configurations.

#### Sprint 2: MediaPipe & Camera Integration (Weeks 3-4)
- Integrate CameraX and Vision Camera frame processor.
- Embed MediaPipe Hands C++ library.
- Deliver real-time 3D coordinate stream to the React Native JS thread via JSI C++ bridges.

#### Sprint 3: TFLite Classifier & Inference Pipeline (Weeks 5-6)
- Quantize the spatial-temporal sign classifier model.
- Configure TFLite C++ runtime with NNAPI and GPU delegates.
- Connect coordinate stream to model inputs and verify translation output state mechanics.

#### Sprint 4: UI Refinement, Accessibility & Packaging (Weeks 7-8)
- Implement glowing SVG skeleton overlays and accessible user views.
- Conduct comprehensive thermal, battery, and latency benchmarks.
- Compile release-ready, split architectures APKs.`
  },
  {
    id: "44",
    title: "Project Timeline",
    category: "Project Management",
    content: `### Project Timeline (Gantt Chart Representation)

A highly structured visual timeline outlining core development phases:

\`\`\`
Task Name                   | W1 | W2 | W3 | W4 | W5 | W6 | W7 | W8 |
----------------------------+----+----+----+----+----+----+----+----+
1. Local Database setup     |XXXX|    |    |    |    |    |    |    |
2. Android JNI Bridges      |    |XXXX|    |    |    |    |    |    |
3. MediaPipe Integration    |    |    |XXXX|XXXX|    |    |    |    |
4. TFLite Model Training    |    |    |    |XXXX|XXXX|    |    |    |
5. Gesture Inference Integration|  |    |    |    |XXXX|XXXX|    |    |
6. Screen UI Polish (Tailwind)|  |    |    |    |    |XXXX|XXXX|    |
7. Performance Optimizations |    |    |    |    |    |    |XXXX|XXXX|
8. Split APK Generation     |    |    |    |    |    |    |    |XXXX|
\`\`\``
  },
  {
    id: "45",
    title: "Team Structure",
    category: "Project Management",
    content: `### Team Structure

An optimal high-performance team organized to deliver this cross-platform ML MVP:

- **Lead Mobile AI Architect (1)**: Owns native C++ compilation, JSI frame processor integration, and MediaPipe GPU subgraphs.
- **React Native Developer (1)**: Builds user interface screens, accessibility assets, and connects the SQLite database thread.
- **Embedded ML Engineer (1)**: Customizes and quantizes the TFLite gesture classifier, tunes training hyperparameters, and tests hardware delegates.
- **QA Automation Tester (1)**: Profiles battery drainage, executes thermal benchmarking, and verifies TalkBack compliance.`
  },
  {
    id: "46",
    title: "Resume Project Description",
    category: "Project Management",
    content: `### Resume-Ready Project Description

Add this professional, impact-driven description to your software engineering resume:

> **SignBridge – Real-Time Offline Sign Language Translator (React Native & Embedded ML)**
> - Engineered an offline-first React Native mobile application translating ASL gestures into text in real-time, completely bypassing cloud dependency and ensuring total data privacy.
> - Integrated **MediaPipe Hands C++ Library** via native JNI wrappers to stream 21 3D hand coordinates (63 floats per frame) at **30 FPS**.
> - Architected a custom **C++ JSI (JavaScript Interface) Bridge** to feed landmark coordinates synchronously to a quantized **TensorFlow Lite LSTM model (1.4MB)** with GPU and NNAPI delegates, reducing end-to-end inference latency to **<45ms**.
> - Implemented an optimized local **SQLite database** using Write-Ahead Logging (WAL) and custom indexes to manage translation history logs and caching on separate execution threads.
> - Designed a fully accessible interface adhering to **WCAG 2.2 AA guidelines**, introducing glowing skeletal SVG visualizers and linear resonant haptic confirmation events.`
  },
  {
    id: "47",
    title: "GitHub Repository Structure",
    category: "Operations",
    content: `### GitHub Repository Structure

A clean, documented directory map for the open-source repository:

\`\`\`
.github/
  └── workflows/
      └── android-build-release.yml  # Automated split-APK gradle builder
android/                             # Native Android configuration files
assets/
  └── models/                        # Pre-packaged MediaPipe and TFLite model weights
ios/                                 # iOS templates (future support placeholders)
src/                                 # Core TypeScript application logic
docs/                                # Project manuals and architecture reports
.gitignore
.env.example
README.md                            # Comprehensive setup manual & installation guidelines
LICENSE                              # Open-source license declaration
\`\`\``
  },
  {
    id: "48",
    title: "Technical Documentation",
    category: "Engineering Practices",
    content: `### Technical Documentation & Quick-Start

#### Native Compilation Requirements
- Android NDK version: **r25c** or higher.
- Android SDK Toolchain: **API level 33** (Android 13.0) target.
- Java Development Kit: **JDK 17** configured in build paths.

#### Rapid Native Compilation Commands
\`\`\`bash
# Install package dependencies
npm install

# Build local android native components with CMake
cd android && ./gradlew assembleDebug

# Launch the offline development application on connected device
cd .. && npx react-native run-android
\`\`\`

#### Essential CMake Configuration (\`android/app/src/main/cpp/CMakeLists.txt\`)
\`\`\`cmake
cmake_minimum_required(VERSION 3.10.2)
project(SignBridgeJsiCore)

# Configure compiler paths
set(CMAKE_CXX_STANDARD 17)

# Load native JSI libraries from react-native
add_library(signbridge-jsi SHARED signbridge-jsi.cpp)
target_link_libraries(signbridge-jsi log android)
\`\`\``
  },
  {
    id: "49",
    title: "Interview Questions and Answers",
    category: "Engineering Practices",
    content: `### Interview Prep: Core Architectural Q&As

#### Q1: Why did you choose React Native JSI over the standard RN Bridge?
**A**: The traditional React Native bridge operates by serializing data into JSON strings on the JS thread, passing it asynchronously across a bridge socket, and deserializing it on the native thread. Doing this 30 times per second with coordinate float arrays introduces critical bottleneck latencies of 150ms+. By using **JSI**, C++ native memory references are bound directly to JS object variables, allowing JavaScript to execute native code synchronously. The frame processor streams landmark coordinates directly into JS space in less than 0.5ms.

#### Q2: How does SignBridge maintain high accuracy across different skin tones and background lighting?
**A**: This is achieved by utilizing MediaPipe's underlying landmark regression model, which is trained on a massive, annotated dataset of diverse populations. The landmark model outputs coordinates relative to the hand wrist index rather than absolute pixel coordinates on the camera screen. This spatial normalization makes the subsequent TFLite gesture classifier completely agnostic to hand size, wrist angle, or local background textures.

#### Q3: How did you optimize SQLite storage to prevent blocking the frame processing thread?
**A**: We enabled **Write-Ahead Logging (WAL)**. Standard SQLite blocks readers when a write operation is active. WAL records database additions in a secondary \`-wal\` log file first and commits them to main storage in large batches on a separate background thread. This enables the UI translation log to execute writes instantly while leaving the main render thread entirely free to update live SVG skeletal nodes without a single frame drop.`
  },
  {
    id: "50",
    title: "Final Development Roadmap",
    category: "Project Management",
    content: `### Final Development Roadmap & Milestones

The deployment plan transitions our local MVP prototype into a distributed, production-grade product:

- **Milestone 1 (Pre-Alpha Setup)**: Build core native templates, secure permission states, and establish our high-speed SQL configurations.
- **Milestone 2 (Alpha Landmark Verification)**: Complete C++ MediaPipe mappings, stream clean landmarks, and display the SVG skeletal framework over our camera feeds.
- **Milestone 3 (Beta Inference Pipeline)**: Fully integrate on-device TFLite model interpretations, debouncing managers, and save-to-history functions.
- **Milestone 4 (Release Optimization)**: Implement comprehensive thermal profiling, verify accessibility standards, generate architecture-split APKs, and publish onto Google Play.`
  }
];
