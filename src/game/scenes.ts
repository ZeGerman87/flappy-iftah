export enum Scene {
  Title,    // logo + tap to start (shown once at boot)
  Ready,    // bird bobbing, "tap to flap" — first tap begins the run
  Play,     // gravity + pipes
  GameOver, // bird has crashed; score panel + medal
}
