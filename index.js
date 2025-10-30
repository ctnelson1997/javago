import { EditorState } from "@codemirror/state";
import { EditorView, keymap } from "@codemirror/view";
import { defaultKeymap } from "@codemirror/commands";
import { java } from "@codemirror/lang-java";
import { syntaxHighlighting, defaultHighlightStyle } from "@codemirror/language";
import { lineNumbers } from "@codemirror/view";

// Initialize editor when the page loads
let editor = new EditorView({
    doc: `public class Main {
    public static void main(String[] args) {
        System.out.println("Hello, World!");
    }
}`,
    extensions: [
        lineNumbers(),
        keymap.of(defaultKeymap),
        java(),
        syntaxHighlighting(defaultHighlightStyle),
        EditorView.theme({
            "&": {
                fontSize: "14px",
                height: "400px"
            }
        })
    ],
    parent: document.getElementById("editor")
});

// Initialize CheerpJ
async function initCheerpJ() {
    try {
        await cheerpjInit({
            enableDebug: false
        });
        console.log("CheerpJ initialized");
    } catch (err) {
        console.error("Failed to initialize CheerpJ:", err);
    }
}

// Initialize when page loads
initCheerpJ();

// Add click handler for the run button
document.getElementById('run').addEventListener('click', () => {
    const code = editor.state.doc.toString();
    executeJavaCode(code);
});

console.log = (...data) => {
    let out = data.filter(d => d !== "CheerpJ runtime ready" && !d.includes("CheerpJ") &&  d !== "Class is loaded, main is starting" && !d.includes("JIT failure") && !d.includes("Jar is loaded")).join("\n");
    if (out.includes("ERROR in")) {
        alert(out);
    }
    document.getElementById("outputText").innerText += out;
}

async function executeJavaCode(code) {
    const outputElement = document.getElementById('outputText');
    const spinner = document.getElementById('spinner');

    outputElement.textContent = 'Compiling...';
    spinner.style.display = 'inline-block'; // Show the spinner


    // console.log(code);

    try {
        // write source
        await cheerpOSAddStringFile("/str/Main.java", code);

        // verify the source we just wrote
        try {
            const srcBlob = await cjFileBlob("/str/Main.java");
            const srcText = srcBlob && typeof srcBlob.text === 'function' ? await srcBlob.text() :
                srcBlob && typeof srcBlob.arrayBuffer === 'function' ? new TextDecoder().decode(new Uint8Array(await srcBlob.arrayBuffer())) :
                    String(srcBlob);
            // console.log("Contents of /str/Main.java:\n" + srcText);
        } catch (vErr) {
            console.error("Failed to verify /str/Main.java:", vErr);
        }

        await cheerpjRunJar("/app/javago/ecj-3.26.0.jar", "-1.8", "-d", "/files/", "/str/Main.java");

        // verify compiled class
        const cls = await cjFileBlob("/files/Main.class");
        if (!cls) {
            const msg = "Compilation finished but /files/Main.class not found.";
            console.error(msg);
            outputElement.innerText = msg;
            return;
        }
        // console.log("Main.class blob:", cls);

        // run the compiled class
        try {
            let x = console.log;
            document.getElementById("outputText").innerText = "Starting program...\n\n";
            await cheerpjRunMain("Main", []);
            document.getElementById("outputText").innerText += "\n\nFinished!\n";
        } catch (runErr) {
            console.error("Running Main failed:", runErr);
            outputElement.innerText = "Run failed: " + (runErr && runErr.message ? runErr.message : String(runErr));
        }


    } catch (error) {
        outputElement.textContent = 'Error: ' + error;
        console.error(error);
    }  finally {
        spinner.style.display = 'none'; // Hide the spinner when done
    }
}

document.getElementById('copy').addEventListener('click', async () => {
    const code = editor.state.doc.toString(); // Assuming 'editor' is your CodeMirror instance
    try {
        await navigator.clipboard.writeText(code);
        const copyButton = document.getElementById('copy');
        copyButton.textContent = "Copied!";
        setTimeout(() => {
            copyButton.textContent = "Copy";
        }, 2000); // Reset text after 2 seconds
    } catch (err) {
        console.error('Failed to copy: ', err);
    }
});
