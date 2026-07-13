package patches_infra_pijul

type Pijul struct {
	cacheDir string
}

func NewPijul(cacheDir string) *Pijul {
	return &Pijul{
		cacheDir: cacheDir,
	}
}
