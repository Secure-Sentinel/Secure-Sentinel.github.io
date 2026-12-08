# secure-sentinel.github.io

Berk Yıldırım'ın kişisel sitesi: vaka çalışmaları, Power BI portföyü ve tarayıcıda çalışan **web SCADA** demosu.

- Statik site, derleme adımı yok: `index.html` + `assets/`
- İçerik metinleri: `assets/js/content.js`
- SCADA simülasyonu: `assets/js/scada.js`. Veri, [powerbi-portfolio](https://github.com/Secure-Sentinel/powerbi-portfolio) deposundaki sentetik veri üreteciyle üretilmiştir (`assets/js/scada-data.js`).

Yerelde çalıştırmak için:

```bash
python -m http.server 8765 --directory .
```

Sitedeki tüm firma, üretim ve rapor verileri sentetiktir.
