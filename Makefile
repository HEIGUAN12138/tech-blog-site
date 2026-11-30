.PHONY: serve build

serve:
	node tools/serve.js

build:
	node tools/build-manifest.js
