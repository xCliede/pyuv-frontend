/// <reference types="vite/client" />

// Anything imported with ?raw is a string
declare module "*?raw" {
    const content: string;
    export default content;
}
