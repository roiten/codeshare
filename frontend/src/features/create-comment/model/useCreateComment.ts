import {useCallback, useState} from "react";
import {commentsApi, mapComment} from "@/entities/comment";
import type {ReviewComment} from "@/entities/comment";
import type {CommentResponse} from "@/entities/comment";

function useCreateComment(
    patchHash: string | undefined,
    patchIdMap: Map<string, number>,
    selectedFile: string,
    onCommentAdded: (comment: ReviewComment) => void,
    onDone: () => void,
) {
    const [isSaving, setIsSaving] = useState(false);

    const saveComment = useCallback(async (text: string) => {
        if (!patchHash) {
            throw new Error("Patch hash not found");
        }

        const reviewPatchId = patchIdMap.get(patchHash);
        if (!reviewPatchId) {
            throw new Error(`reviewPatchId not found for hash: ${patchHash}`);
        }

        setIsSaving(true);

        try {
            const request = {
                reviewPatchId,
                fromLine: 0,
                toLine: 0,
                fromChar: 0,
                toChar: 0,
                text: text.trim(),
            };

            const apiComment: CommentResponse = await commentsApi.createComment(request);

            const newComment = mapComment(apiComment, selectedFile);

            onCommentAdded(newComment);
            onDone();
        } catch (err) {
            console.error("Failed to save comment:", err);
            alert("Failed to save comment. Please try again.");
        } finally {
            setIsSaving(false);
        }
    }, [patchHash, patchIdMap, selectedFile, onCommentAdded, onDone]);

    return {saveComment, isSaving};
}

export {useCreateComment};
