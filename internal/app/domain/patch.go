package domain

type ReviewPatch struct {
	ReviewPatchId int64    `json:"reviewPatchId"`
	PatchHash     string    `json:"patchHash"`
	ReviewRequestId int64    `json:"reviewRequestId"`
}

func NewPatch(id int64, patchHash string, reviewRequestId int64) ReviewPatch {
	return ReviewPatch {
		ReviewPatchId:           id,
		PatchHash: patchHash,
		ReviewRequestId: reviewRequestId,
	}
}
