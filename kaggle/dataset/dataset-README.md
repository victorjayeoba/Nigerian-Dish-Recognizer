# Nigerian Dishes (curated)

2344 images of 9 Nigerian dishes from the Kaggle Nigeria Food AI Dataset, cleaned, de-duplicated, label-reviewed and split 70/15/15.

## Source
- Nigeria Food AI Dataset, Kaggle, https://www.kaggle.com/datasets/elinteerie/nigeria-food-ai-dataset (images collected from Bing and Facebook; no licence stated)
- Checked and not used: Osadebey, Oyefusi & Udeogu (2024), Nigerian Food Dataset, Mendeley Data, https://doi.org/10.17632/2vktdxfxv7.2. 97.5% of its files are byte-identical to files in the Kaggle dataset.

## Processing
1. 9 of the 14 classes kept (the other 5 have under 100 images); "akarabread" renamed Akara.
2. EXIF rotation fixed, converted to RGB, images under 150 px removed, resized to at most 512 px (JPEG q92).
3. Near-duplicates removed (perceptual hash, Hamming distance <= 5); images filed under two different dishes removed.
4. Suspect labels flagged by 5-fold cross-validated logistic regression on EfficientNetV2-B0 ImageNet features, reviewed by hand; wrong, ambiguous and non-food images removed.
5. Stratified split, seed 42. `metadata.csv` maps every image to its class, split, source dataset and original file.

## Counts
```
split          train  val  test  total
Akara            103   22    22    147
Edikang Ikong     63   13    14     90
Egusi soup       309   67    66    442
Ewedu soup       103   22    22    147
Jollof rice      237   51    51    339
Moi moi          126   27    27    180
Ogbono soup      311   67    67    445
Okra soup        275   59    59    393
Puff puff        113   24    24    161
```
