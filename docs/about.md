NOT THIS. See /home/danny/hyperdata/postcraft/docs/postcraft/about.md


## Build Postcraft

```sh
cd ~/github/transmissions # my local path
./del2.sh
./trans md-to-sparqlstore ~/github/danny.ayers.name/postcraft
./trans postcraft-statics ~/github/danny.ayers.name/postcraft #
./trans sparqlstore-to-html ~/github/danny.ayers.name/postcraft
./trans sparqlstore-to-site-indexes ~/github/danny.ayers.name/postcraft
```