# PDF assets

The Kinvecta logo is the official transparent artwork for use on light backgrounds.

Inter Regular and Bold are Latin subsets of [Inter from Google Fonts](https://github.com/google/fonts/tree/main/ofl/inter) with optical size 14. The [SIL Open Font License](OFL.txt) accompanies the font files. The generator embeds the glyphs needed in each document so the files print offline.

To regenerate the font files with FontTools, run the following in this directory with the original variable font saved as Inter.ttf.

```sh
for weight in 400 700; do
  fonttools varLib.instancer --static --update-name-table -o "/tmp/Inter-$weight.ttf" Inter.ttf wght="$weight" opsz=14
  pyftsubset "/tmp/Inter-$weight.ttf" --unicodes='U+0000-00FF,U+2000-206F,U+20AC,U+2190-2199,U+2264-2265,U+2212' --name-IDs='*' --output-file="Inter-$weight.ttf"
done
```
