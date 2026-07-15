import { useState } from "react";
import styles from "../../PatchViewer.module.css";

interface CommentFormProps {
  onSave: (value: string) => void;
  onCancel: () => void;
}

export function CommentForm({ onSave, onCancel }: CommentFormProps) {
  const [text, setText] = useState("");

  return (
    <form
      className={styles.commentForm}
      onSubmit={(event) => {
        event.preventDefault();
        onSave(text);
      }}
    >
      <textarea
        value={text}
        onChange={(event) => setText(event.target.value)}
        placeholder="Write a review comment..."
        autoFocus
      />
      <div>
        <button type="submit">Save</button>
        <button type="button" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </form>
  );
}
