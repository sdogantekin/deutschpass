# Deutschpass: kullanım rehberi

Bu dosya senin için. Claude Code bunu otomatik okumaz (CLAUDE.md import etmiyor).

## 1. Kurulum (5 dakika)

1. Boş bir klasör aç, zip'in içindekileri oraya çıkar. Gizli `.claude` klasörünün de çıktığından emin ol.
2. `git init` yap. Node.js kurulu olmalı (`node -v`).
3. Klasörde Claude Code'u başlat.
4. `/agents` yaz, 8 agent'ın göründüğünü kontrol et: architect, frontend-dev, content-engineer, content-verifier, qa-tester, code-reviewer, ui-a11y-reviewer, product-analyst.
5. `/memory` yaz, CLAUDE.md, FACTORY.md ve PROJECT.md'nin yüklendiğini kontrol et. Yüklenmediyse ilk promptta dosyaları açıkça okut.
6. `/permissions` ile güvendiğin komutlara önceden izin ver (`npm run *`, `git status`, `git diff`, `git log`, `git add`, `git commit`). Aksi halde fabrika her adımda izin için durur. `git push`, silme komutları ve paket kurulumları için her seferinde sormasını tercih et.

## 2. İlk prompt

```
Read CLAUDE.md, FACTORY.md, PROJECT.md, and requirements.md.
We are starting milestone M0. Do not write code yet.

1. Summarize your understanding in 5 bullets and list your assumptions and open questions.
2. Break M0 into tasks in TASKS.md (owner agent, acceptance criteria for each).
3. Tell me which decisions you need from me.

Then wait for my approval.
```

Cevabı oku. Varsayımlar ve sorular mantıklıysa cevapla, sonra:

```
Approved. Run M0 following FACTORY.md. Delegate each task to its owner agent, run the quality gates, and send finished work to the reviewers. Stop at the milestone checkpoint.
```

## 3. Fabrika çalışırken ne olur, sen ne yaparsın

| Durum | Sen ne yaparsın |
|-------|-----------------|
| Ana oturum görevleri agent'lara dağıtır, kapıları çalıştırır, reviewer'lara gönderir | Bekle. İstersen `TASKS.md` ve `reviews/` klasörüne bak |
| En fazla 5 görevden sonra kısa durum raporu gelir | Oku, sorun yoksa "continue" de |
| Görev `BLOCKED` olur (2 review turunda çözülmedi) | Aşağıdaki hazır prompt ile karar ver |
| Büyük bağımlılık, veri modeli değişikliği, yasal metin, deploy, analitik açma gibi konular | Karar senin, orkestratör durup soracak |
| Çeviri ve açıklamaların `reviewed` yapılması | Sadece sen yaparsın |
| Milestone sonu | Sonucu incele, onayla, metrikleri tamamla (aşağıda) |

## 4. Her milestone için rutin

**Başlangıç** (M0'dan sonraki her milestone için):

```
Start milestone M1. Follow FACTORY.md: first write the task plan in TASKS.md, then wait for my approval.
```

**Bitiş:** Orkestratör gate sonuçlarını ve özetini verir. Sen:

1. Uygulamayı kendin çalıştır ve dene.
2. `reviews/` klasöründeki raporlara göz at.
3. Şunu söyle:

```
Run all gates, then fill docs/factory-metrics.md with everything you can compute from TASKS.md and reviews/. Leave the quality rating and comments for me.
```

4. Metriklerin kalitesini sen puanla (1 ile 5) ve yorumunu yaz.
5. Bağlamı temizle (`/clear`) ve bir sonraki milestone'u şu promptla devam ettir:

```
Read CLAUDE.md, FACTORY.md, PROJECT.md. Then read TASKS.md, docs/decisions.md, and the latest files in reviews/. Summarize where we are and what comes next. Wait for my approval before starting.
```

## 5. M1 için özel notlar

- **M1'i iki checkpoint'e böl.** Önce veri (resmi kataloğun işlenmesi, doğrulama, çeviri taslakları), sonra arayüz ve sınav modu. Planı onaylarken bunu iste: "Plan M1 with two checkpoints: data first, then UI and exam mode."
- **Resmi kaynak:** `content-engineer` BAMF kataloğunun resmi kaynağını bulup `docs/sources.md`'ye yazacak. Kaynak adresini ve kullanım koşullarını sen de kontrol et. Doğrulamadan veriyi kullanma.
- **Çeviri taslakları:** Hepsi `draft` olarak gelir. Milestone sonunda rastgele 20 ila 30 soruyu kendin oku. `content-verifier` örneklem kontrolü yapar, ama son söz senin.

## 6. Sık durumlar için hazır promptlar

**Ana oturum bir işi kendisi yapıyor:**
```
Stop. Delegate this to the <agent-name> subagent, as FACTORY.md says.
```

**Bir görev BLOCKED:**
```
Show me the BLOCKED task, both review reports, and your recommendation. I will decide.
```

**Kapsam değişikliği gerekiyor gibi görünüyor:**
```
Do not change scope. Write the proposal in docs/decisions.md, with options and tradeoffs, and ask me.
```

**Agent'lar kötü rapor yazıyor ya da gereksiz yorum yığıyor:**
```
Read the last 3 reports in reviews/ and propose changes to the agent definitions in .claude/agents/. Do not apply them, just propose.
```

**Bir agent kendi alanının dışına çıktı:**
```
Revert the changes outside <agent-name>'s area and explain why they happened. Then redo the task within the rules in PROJECT.md.
```

## 7. Dosya haritası

| Dosya | Ne için |
|-------|---------|
| `requirements.md` | Ne yapılacak: kapsam, modüller, milestone'lar, kabul kriterleri |
| `CLAUDE.md` | Genel çalışma ilkeleri (senin template'in) + import'lar |
| `FACTORY.md` | Takım nasıl çalışır (yeniden kullanılabilir) |
| `PROJECT.md` | Deutschpass'a özel kurallar, kalite kapıları, ekstra kontroller |
| `.claude/agents/` | 8 agent tanımı |
| `TASKS.md` | Görev panosu (orkestratör yönetir) |
| `docs/decisions.md` | Mimari ve ürün kararları |
| `docs/sources.md` | Resmi veri kaynakları ve kullanım koşulları |
| `docs/tracking-plan.md` | Analitik event'leri ve metrik tanımları |
| `docs/factory-metrics.md` | Deney ölçümleri (her milestone sonu doldur) |
| `docs/insights/` | Yayından sonra product-analyst'in haftalık notları |
| `reviews/` | Reviewer raporları |

## 8. Deneyi ölçülebilir tut

Bu proje aynı zamanda bir fabrika denemesi. M1 ve sonrasında `docs/factory-metrics.md`'yi doldurmayı atlama. M2'yi tek agent ile ya da farklı bir ayarla yapıp karşılaştırırsan hangi agent'ın işe yaradığını, hangisinin yük olduğunu net görürsün.
