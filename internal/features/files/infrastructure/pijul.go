package files_infrastructure

type Commander struct {
	cacheDir string
}

func NewCommander(cacheDir string) *Commander {
	return &Commander{
		cacheDir: cacheDir,
	}
}
