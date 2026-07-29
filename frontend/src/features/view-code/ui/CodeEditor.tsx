import CodeMirror from '@uiw/react-codemirror';
import { javascript } from '@codemirror/lang-javascript';
import styles from './CodeEditor.module.css';

type CodeEditorProps = {
    code: string;
}

const CodeEditor = ({ code }: CodeEditorProps) => {
    return (
        <div className={styles.wrapper}>
            <CodeMirror
                value={code}
                extensions={[javascript()]}
                editable={false}
                className={styles.editor}
            />
        </div>
    );
};

export { CodeEditor };