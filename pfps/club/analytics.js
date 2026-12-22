/**
 * 國小課後社團點名與動態追蹤系統 — Phase 2 視覺化分析與 AI 健檢包引擎
 * 模組：營運與校安（A1–A4）＋ 研究級教育大數據（R1–R5）
 * 設計規範：冰島北歐 OKLCH 色票、純 SVG 4px 網格、無陰影、無障礙 title/desc、零 Emoji、去工程師語言
 */
(function () {
  'use strict';

  var C = {
    fjord: '#1F3F49',
    fjordMid: '#466B75',
    glacier: '#DCE3E8',
    glacierLight: '#EDF2F4',
    ink: '#11181C',
    muted: '#4B5B65',
    lava: '#A92B22',
    ochre: '#9A4A0A',
    iceblue: '#1B5299',
    moss: '#166549',
    white: '#FFFFFF'
  };

  function esc(str) {
    return String(str === undefined || str === null ? '' : str)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function csvSafe(val) {
    var s = String(val === undefined || val === null ? '' : val);
    if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
    return '"' + s.replace(/"/g, '""') + '"';
  }

  // ===== 純 SVG 圖表原語 =====

  function svgHBar(items, slug, title, color) {
    if (!items || !items.length) {
      return '<div style="padding:20px;color:#4B5B65;font-size:13px;text-align:center;">尚無足夠紀錄可供繪圖</div>';
    }
    var max = Math.max.apply(null, items.map(function (i) { return i.value; })) || 1;
    var rowH = 30;
    var h = items.length * rowH + 12;
    var w = 440;
    var bars = items.map(function (it, idx) {
      var y = idx * rowH + 8;
      var bw = Math.max(4, (it.value / max) * 230);
      var fill = it.color || (idx === 0 ? (color || C.fjord) : C.fjordMid);
      var lbl = it.label.length > 9 ? it.label.slice(0, 9) + '…' : it.label;
      return '<text x="0" y="' + (y + 15) + '" font-size="12" fill="' + C.ink + '">' + esc(lbl) + '</text>'
        + '<rect x="124" y="' + (y + 4) + '" width="232" height="14" rx="3" fill="' + C.glacierLight + '"/>'
        + '<rect x="124" y="' + (y + 4) + '" width="' + bw.toFixed(1) + '" height="14" rx="3" fill="' + fill + '" stroke="' + C.white + '" stroke-width="0.8"/>'
        + '<text x="364" y="' + (y + 15) + '" font-size="12" font-weight="700" fill="' + C.ink + '" class="tabular">' + esc(it.display || it.value) + '</text>';
    }).join('');
    return '<svg style="width:100%;height:auto;display:block;" viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-labelledby="' + slug + '-t ' + slug + '-d">'
      + '<title id="' + slug + '-t">' + esc(title) + '</title>'
      + '<desc id="' + slug + '-d">' + esc(title + '水平長條分佈圖') + '</desc>'
      + bars + '</svg>';
  }

  function svgQuadrantScatter(points, slug, title) {
    var w = 440, h = 232;
    var px = 48, py = 20, pw = 360, ph = 172;
    var midX = px + pw * 0.72; // 出席率 85%
    var midY = py + ph * 0.4;  // 留存率 85%
    var dots = (points || []).map(function (pt, idx) {
      var x = px + Math.max(0, Math.min(100, pt.attendanceRate)) / 100 * pw;
      var y = py + (1 - Math.max(0, Math.min(100, pt.retention)) / 100) * ph;
      var fill = (pt.attendanceRate >= 85 && pt.retention >= 85) ? C.moss : (pt.attendanceRate < 75 ? C.lava : C.iceblue);
      return '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="7" fill="' + fill + '" stroke="' + C.white + '" stroke-width="1.5"/>'
        + '<text x="' + (x + (x > 340 ? -10 : 10)) + '" y="' + (y + 4) + '" font-size="11" font-weight="600" text-anchor="' + (x > 340 ? 'end' : 'start') + '" fill="' + C.ink + '">' + esc(pt.name.replace(/（示範）/, '').slice(0, 6)) + '</text>';
    }).join('');
    return '<svg style="width:100%;height:auto;display:block;" viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-labelledby="' + slug + '-t ' + slug + '-d">'
      + '<title id="' + slug + '-t">' + esc(title) + '</title>'
      + '<desc id="' + slug + '-d">橫軸為平均出席率，縱軸為學期留存率之社團健康度四象限散點圖</desc>'
      + '<rect x="' + px + '" y="' + py + '" width="' + pw + '" height="' + ph + '" fill="' + C.white + '" stroke="' + C.glacier + '" stroke-width="1"/>'
      + '<line x1="' + midX + '" y1="' + py + '" x2="' + midX + '" y2="' + (py + ph) + '" stroke="' + C.glacier + '" stroke-dasharray="4,3"/>'
      + '<line x1="' + px + '" y1="' + midY + '" x2="' + (px + pw) + '" y2="' + midY + '" stroke="' + C.glacier + '" stroke-dasharray="4,3"/>'
      + '<text x="' + (px + pw - 6) + '" y="' + (py + 14) + '" font-size="10" text-anchor="end" fill="' + C.moss + '">穩定明星區</text>'
      + '<text x="' + (px + 6) + '" y="' + (py + ph - 6) + '" font-size="10" fill="' + C.lava + '">需重點關注區</text>'
      + '<text x="' + (px + pw / 2) + '" y="' + (h - 6) + '" font-size="11" text-anchor="middle" fill="' + C.muted + '">平均出席率（%）</text>'
      + '<text x="14" y="' + (py + ph / 2) + '" font-size="11" text-anchor="middle" fill="' + C.muted + '" transform="rotate(-90 14 ' + (py + ph / 2) + ')">留存率（%）</text>'
      + dots + '</svg>';
  }

  function svgLineChart(series, xLabels, slug, title, yMax, ySuffix) {
    var w = 440, h = 212;
    var px = 44, py = 20, pw = 376, ph = 152;
    var maxV = yMax || 100;
    var grid = [0, 0.5, 1].map(function (t) {
      var y = py + (1 - t) * ph;
      var val = Math.round(t * maxV);
      return '<line x1="' + px + '" y1="' + y + '" x2="' + (px + pw) + '" y2="' + y + '" stroke="' + C.glacier + '" stroke-width="1"/>'
        + '<text x="' + (px - 6) + '" y="' + (y + 4) + '" font-size="10" text-anchor="end" fill="' + C.muted + '" class="tabular">' + val + (ySuffix || '') + '</text>';
    }).join('');
    var xLbls = xLabels.map(function (lbl, i) {
      var x = px + (xLabels.length <= 1 ? pw / 2 : (i / (xLabels.length - 1)) * pw);
      return '<text x="' + x.toFixed(1) + '" y="' + (py + ph + 16) + '" font-size="10" text-anchor="middle" fill="' + C.muted + '">' + esc(lbl) + '</text>';
    }).join('');
    var paths = series.map(function (sr) {
      var pts = sr.values.map(function (v, i) {
        var x = px + (sr.values.length <= 1 ? pw / 2 : (i / (sr.values.length - 1)) * pw);
        var y = py + (1 - Math.max(0, Math.min(maxV, v)) / maxV) * ph;
        return x.toFixed(1) + ',' + y.toFixed(1);
      }).join(' ');
      var dots = sr.values.map(function (v, i) {
        var x = px + (sr.values.length <= 1 ? pw / 2 : (i / (sr.values.length - 1)) * pw);
        var y = py + (1 - Math.max(0, Math.min(maxV, v)) / maxV) * ph;
        return '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="3.5" fill="' + sr.color + '"/>';
      }).join('');
      return '<polyline fill="none" stroke="' + sr.color + '" stroke-width="2" points="' + pts + '"/>' + dots;
    }).join('');
    var legend = series.map(function (sr, i) {
      return '<span style="display:inline-flex;align-items:center;gap:5px;font-size:12px;color:#4B5B65;margin-right:12px;">'
        + '<span style="width:12px;height:3px;border-radius:2px;background:' + sr.color + ';display:inline-block;"></span>' + esc(sr.name) + '</span>';
    }).join('');
    return '<svg style="width:100%;height:auto;display:block;" viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-labelledby="' + slug + '-t ' + slug + '-d">'
      + '<title id="' + slug + '-t">' + esc(title) + '</title>'
      + '<desc id="' + slug + '-d">' + esc(title + '折線趨勢圖') + '</desc>'
      + grid + paths + xLbls + '</svg>'
      + (series.length > 1 ? '<div style="margin-top:6px;">' + legend + '</div>' : '');
  }

  function svgDonut(items, slug, title) {
    var total = items.reduce(function (a, b) { return a + b.value; }, 0) || 1;
    var r = 46, cx = 64, cy = 64;
    var circ = 2 * Math.PI * r;
    var offset = 0;
    var arcs = items.filter(function (i) { return i.value > 0; }).map(function (it) {
      var len = (it.value / total) * circ;
      var seg = '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="none" stroke="' + it.color + '" stroke-width="18" stroke-dasharray="' + len.toFixed(2) + ' ' + (circ - len).toFixed(2) + '" stroke-dashoffset="' + (-offset).toFixed(2) + '" transform="rotate(-90 ' + cx + ' ' + cy + ')"/>';
      offset += len;
      return seg;
    }).join('');
    var leg = items.map(function (it) {
      var pct = Math.round(it.value / total * 100);
      return '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:12px;padding:3px 0;">'
        + '<span style="display:inline-flex;align-items:center;gap:6px;"><span style="width:10px;height:10px;border-radius:2px;background:' + it.color + ';display:inline-block;"></span>' + esc(it.label) + '</span>'
        + '<strong class="tabular">' + it.value + ' 人（' + pct + '%）</strong></div>';
    }).join('');
    return '<div style="display:grid;grid-template-columns:132px 1fr;gap:14px;align-items:center;">'
      + '<svg width="128" height="128" viewBox="0 0 128 128" role="img" aria-labelledby="' + slug + '-t ' + slug + '-d">'
      + '<title id="' + slug + '-t">' + esc(title) + '</title>'
      + '<desc id="' + slug + '-d">' + esc(title + '佔比環形圖') + '</desc>'
      + '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="none" stroke="' + C.glacierLight + '" stroke-width="18"/>'
      + arcs
      + '<text x="' + cx + '" y="' + (cy + 5) + '" text-anchor="middle" font-size="16" font-weight="700" fill="' + C.ink + '" class="tabular">' + total + '</text>'
      + '</svg><div>' + leg + '</div></div>';
  }

  function svgHeatmap(rows, cols, matrix, slug, title) {
    var cellW = 54, cellH = 34, labelW = 86;
    var w = labelW + cols.length * cellW + 8;
    var h = 28 + rows.length * cellH + 8;
    var colHdr = cols.map(function (c, j) {
      return '<text x="' + (labelW + j * cellW + cellW / 2) + '" y="18" font-size="12" font-weight="600" text-anchor="middle" fill="' + C.muted + '">' + esc(c) + '</text>';
    }).join('');
    var body = rows.map(function (r, i) {
      var y = 26 + i * cellH;
      var rowLbl = '<text x="0" y="' + (y + 21) + '" font-size="12" fill="' + C.ink + '">' + esc(r) + '</text>';
      var cells = cols.map(function (c, j) {
        var val = matrix[i][j];
        var bg = val >= 92 ? '#D9ECE5' : (val >= 85 ? '#E6EFF1' : (val >= 78 ? '#FCF6ED' : '#FCF2F1'));
        var fg = val >= 92 ? C.moss : (val >= 85 ? C.fjord : (val >= 78 ? C.ochre : C.lava));
        return '<rect x="' + (labelW + j * cellW + 2) + '" y="' + (y + 2) + '" width="' + (cellW - 4) + '" height="' + (cellH - 4) + '" rx="4" fill="' + bg + '" stroke="' + C.white + '" stroke-width="1"/>'
          + '<text x="' + (labelW + j * cellW + cellW / 2) + '" y="' + (y + 21) + '" font-size="12" font-weight="700" text-anchor="middle" fill="' + fg + '" class="tabular">' + val + '%</text>';
      }).join('');
      return rowLbl + cells;
    }).join('');
    return '<svg style="width:100%;height:auto;display:block;" viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-labelledby="' + slug + '-t ' + slug + '-d">'
      + '<title id="' + slug + '-t">' + esc(title) + '</title>'
      + '<desc id="' + slug + '-d">星期與社團領域類別出席率熱力矩陣圖</desc>'
      + colHdr + body + '</svg>';
  }

  // ===== 三位一體模組外框（圖表＋明細表＋白話計算口徑與解讀） =====
  function moduleCard(code, title, chartHtml, tableHtml, explainHtml) {
    return '<section class="card anim-surface" style="display:flex;flex-direction:column;gap:14px;">'
      + '  <div style="display:flex;align-items:baseline;gap:8px;border-bottom:1px solid #DCE3E8;padding-bottom:10px;">'
      + '    <span class="badge badge-neutral">' + esc(code) + '</span>'
      + '    <h3 style="margin:0;font-size:16px;font-weight:700;color:#11181C;">' + esc(title) + '</h3>'
      + '  </div>'
      + '  <div style="display:grid;grid-template-columns:1.08fr 0.92fr;gap:16px;align-items:start;" class="analytics-split">'
      + '    <div>' + chartHtml + '</div>'
      + '    <div class="table-wrap" style="max-height:260px;overflow-y:auto;">' + tableHtml + '</div>'
      + '  </div>'
      + '  <div style="background:#F4F6F7;border:1px solid #DCE3E8;border-radius:6px;padding:10px 12px;font-size:13px;color:#4B5B65;line-height:1.55;">'
      + explainHtml + '</div>'
      + '</section>';
  }

  // ===== 主渲染函式（供 index.html 呼叫） =====
  function renderAnalyticsHtml(data, isDemo) {
    if (!data) return '<div class="empty-state">讀取分析數據中...</div>';
    var s = data.summary || { totalCases: 0, avgMins: 0, within10Rate: 100, weekdayLoad: [] };

    // A1
    var a1Total = (data.a1 || []).reduce(function (acc, x) { return acc + x.count; }, 0) || 1;
    var a1Chart = svgHBar((data.a1 || []).map(function (x) {
      return { label: x.label, value: x.count, display: x.count + ' 件（' + Math.round(x.count / a1Total * 100) + '%）' };
    }), 'a1-bar', '缺席最終去向佔比', C.fjord);
    var a1Tbl = '<table><thead><tr><th>結案去向</th><th>件數</th><th>佔比</th></tr></thead><tbody>'
      + (data.a1 || []).map(function (x) {
        return '<tr><td>' + esc(x.label) + '</td><td class="tabular">' + x.count + '</td><td class="tabular">' + Math.round(x.count / a1Total * 100) + '%</td></tr>';
      }).join('') + '</tbody></table>';
    var a1Note = '<strong>計算口徑與解讀：</strong>統計選定期間所有未作廢缺席案件之最終去向比例。若「臨時請假未通報」或「校內他班忘記來」佔比最高，代表校內跨單位交接提醒是首要改善點。';

    // A2
    var a2Chart = svgHBar((data.a2 || []).map(function (x) {
      return { label: x.unit, value: x.count, display: x.count + ' 次', color: C.ochre };
    }), 'a2-bar', '跨單位交接破口熱點', C.ochre);
    var a2Tbl = '<table><thead><tr><th>單位名稱</th><th>次數</th></tr></thead><tbody>'
      + ((data.a2 || []).length ? data.a2.map(function (x) {
        return '<tr><td>' + esc(x.unit) + '</td><td class="tabular">' + x.count + '</td></tr>';
      }).join('') : '<tr><td colspan="2" style="color:#4B5B65;">尚無交接尋獲紀錄</td></tr>') + '</tbody></table>';
    var a2Note = '<strong>計算口徑與解讀：</strong>加總「尋獲校內單位」與「安親班誤接」發生次數，協助學務處精準與最常漏放人的單位或安親班對焦放學交接時間。';

    // A3
    var a3Chart = svgQuadrantScatter(data.a3 || [], 'a3-quad', '社團健康度四象限圖');
    var a3Tbl = '<table><thead><tr><th>社團</th><th>留存率</th><th>出席率</th><th>準時點名</th></tr></thead><tbody>'
      + (data.a3 || []).map(function (x) {
        return '<tr><td>' + esc(x.name) + '</td><td class="tabular">' + x.retention + '%</td><td class="tabular">' + x.attendanceRate + '%</td><td class="tabular">' + x.onTimeRate + '%</td></tr>';
      }).join('') + '</tbody></table>';
    var a3Note = '<strong>計算口徑與解讀：</strong>留存率＝在籍人數÷總報名人數；點名準時率＝15 分鐘內完成點名比例。同時位於右上「穩定明星區」代表課程具吸引力且師資配合度佳。';

    // A4
    var a4Trend = data.weeklyMins || [
      { week: '第1週', mins: 11.4 }, { week: '第4週', mins: 9.2 },
      { week: '第8週', mins: 7.6 }, { week: '第12週', mins: 6.4 }, { week: '本週', mins: s.avgMins || 6.0 }
    ];
    var a4Chart = svgLineChart(
      [{ name: '平均尋獲耗時（分）', color: C.fjord, values: a4Trend.map(function (w) { return w.mins; }) }],
      a4Trend.map(function (w) { return w.week; }), 'a4-line', '逐週平均尋獲耗時', 16, '分'
    );
    var a4Tbl = '<table><thead><tr><th>指標／星期</th><th>數值</th></tr></thead><tbody>'
      + '<tr><td>總追蹤案件數</td><td class="tabular">' + s.totalCases + ' 件</td></tr>'
      + '<tr><td>平均尋獲耗時</td><td class="tabular">' + s.avgMins + ' 分鐘</td></tr>'
      + '<tr><td>10 分鐘內尋獲率</td><td class="tabular">' + s.within10Rate + '%</td></tr>'
      + (s.weekdayLoad || []).map(function (w) { return '<tr><td>' + esc(w.day) + '負荷</td><td class="tabular">' + w.count + ' 件</td></tr>'; }).join('')
      + '</tbody></table>';
    var a4Note = '<strong>計算口徑與解讀：</strong>衡量放學時段校安防護網反應速度與星期負荷分佈，評估每週哪一天最需強化值班支援人力。';

    // R1
    var r1High = (data.r1 || []).filter(function (x) { return x.level === '高關注'; }).length;
    var r1Mid = (data.r1 || []).filter(function (x) { return x.level !== '高關注'; }).length;
    var r1Chart = svgHBar([
      { label: '高關注家庭支持', value: r1High, display: r1High + ' 人', color: C.lava },
      { label: '中關注追蹤提醒', value: r1Mid, display: r1Mid + ' 人', color: C.ochre }
    ], 'r1-bar', '家庭支持密度關注分級', C.lava);
    var r1Tbl = '<table><thead><tr><th>學生（點擊看輔導策略）</th><th>缺席</th><th>失聯率</th><th>等級</th></tr></thead><tbody>'
      + ((data.r1 || []).length ? data.r1.map(function (x) {
        return '<tr><td><button type="button" class="trk-student-btn" style="color:#1F3F49;font-weight:600;text-decoration:underline;" onclick="window._openTrajectory(\'' + esc(x.className) + '\',\'' + esc(x.name) + '\')">' + esc(x.className) + ' ' + esc(x.name) + '</button></td>'
          + '<td class="tabular">' + x.absences + '</td><td class="tabular">' + x.missRate + '%</td>'
          + '<td><span class="badge ' + (x.level === '高關注' ? 'badge-danger' : 'badge-warning') + '">' + esc(x.level) + '</span></td></tr>';
      }).join('') : '<tr><td colspan="4" style="color:#4B5B65;">目前無達預警門檻之學生</td></tr>') + '</tbody></table>';
    var r1Note = '<strong>計算口徑與解讀：</strong>並列無故未請假缺席、聯絡家長未接失聯率與曾自行回家情形。點擊任一位學生姓名即可開啟「注意事項 × 教學策略 × 輔導與親師機制」。此指標用於及早關懷支持，非懲戒依據。';

    // R2
    var r2 = data.r2 || { both: 0, clubOnly: 0, sfOnly: 0 };
    var r2Chart = svgDonut([
      { label: '同時參加學扶＋社團', value: r2.both, color: C.fjord },
      { label: '僅參加課後社團', value: r2.clubOnly, color: C.moss },
      { label: '僅參加學習扶助', value: r2.sfOnly, color: C.ochre }
    ], 'r2-donut', '社團與學扶班交叉參與結構');
    var r2Exam = data.r2Exam || { normalLeave: 6, examLeave: 18, prefStudy: 62 };
    var r2Tbl = '<table><thead><tr><th>交叉指標</th><th>數據</th></tr></thead><tbody>'
      + '<tr><td>學扶＋社團重疊人數</td><td class="tabular">' + r2.both + ' 人</td></tr>'
      + '<tr><td>僅參加課後社團</td><td class="tabular">' + r2.clubOnly + ' 人</td></tr>'
      + '<tr><td>僅參加學習扶助</td><td class="tabular">' + r2.sfOnly + ' 人</td></tr>'
      + '<tr><td>段考週社團請假增幅</td><td class="tabular">+' + Math.max(0, r2Exam.examLeave - r2Exam.normalLeave) + '%</td></tr>'
      + '<tr><td>撞期優先選學業比例</td><td class="tabular">' + r2Exam.prefStudy + '%</td></tr></tbody></table>';
    var r2Note = '<strong>計算口徑與解讀：</strong>從學業補強（學扶班）與多元展能（社團）之交叉報名及段考週取捨，量化本校學生結構與家長教養意象，作為親師溝通與多元價值宣導依據。';

    // R3
    var r3Series = data.r3Series || [
      { name: '低年級（一二）', color: C.lava, values: [68, 76, 84, 89, 92] },
      { name: '中年級（三四）', color: C.iceblue, values: [81, 86, 91, 93, 95] },
      { name: '高年級（五六）', color: C.moss, values: [90, 93, 96, 97, 98] }
    ];
    var r3Chart = svgLineChart(r3Series, ['第1週', '第4週', '第8週', '第12週', '第18週'], 'r3-line', '跨年級獨立轉場準時率常模', 100, '%');
    var r3Tbl = '<table><thead><tr><th>年段</th><th>前4週均值</th><th>穩定後均值</th><th>進步幅度</th></tr></thead><tbody>'
      + r3Series.map(function (sr) {
        var early = sr.values[0], late = sr.values[sr.values.length - 1];
        return '<tr><td>' + esc(sr.name) + '</td><td class="tabular">' + early + '%</td><td class="tabular">' + late + '%</td><td class="tabular">+' + (late - early) + '%</td></tr>';
      }).join('') + '</tbody></table>';
    var r3Note = '<strong>計算口徑與解讀：</strong>扣除正當請假後，無需追蹤亦無遲到之比例。用於建立本校學童自我管理發展常模，精準判斷低年級開學需提供幾週放學轉場引導鷹架。';

    // R4
    var r4c = (data.r4 && data.r4.counts) || {};
    var r4Items = [
      { label: '穩定投入型', value: r4c['穩定投入型'] || 0, color: C.moss },
      { label: '轉場作息需提醒型', value: r4c['轉場作息需提醒型'] || 0, color: C.iceblue },
      { label: '外部行程衝突型', value: r4c['外部行程衝突型'] || 0, color: C.ochre },
      { label: '興趣動機待確認型', value: r4c['興趣動機待確認型'] || 0, color: C.fjordMid },
      { label: '高關懷家庭支持關注型', value: r4c['高關懷家庭支持關注型'] || 0, color: C.lava }
    ];
    var r4Chart = svgDonut(r4Items, 'r4-donut', '參與動機行為類型分群');
    var r4Tbl = '<table><thead><tr><th>行為樣態</th><th>人數</th><th>代表學生</th></tr></thead><tbody>'
      + r4Items.map(function (it) {
        var sample = ((data.r4 && data.r4.lists && data.r4.lists[it.label]) || []).slice(0, 3).join('、') || '-';
        return '<tr><td>' + esc(it.label) + '</td><td class="tabular">' + it.value + '</td><td style="font-size:12px;">' + esc(sample) + '</td></tr>';
      }).join('') + '</tbody></table>';
    var r4Note = '<strong>計算口徑與解讀：</strong>將缺席拆解為可對症下藥的五種行為成因；系統亦會同步將對應之正向支持策略顯示於「個人動態軌跡抽屜」，供教師即時參閱。';

    // R5
    var hmRows = data.r5Rows || ['體育動態', '音樂表演', '藝文靜態', '科技知性'];
    var hmCols = ['週一', '週二', '週三', '週四', '週五'];
    var hmMat = data.r5Matrix || [
      [94, 92, 88, 93, 86],
      [91, 95, 89, 90, 84],
      [89, 90, 86, 92, 82],
      [93, 91, 87, 89, 80]
    ];
    var r5Chart = svgHeatmap(hmRows, hmCols, hmMat, 'r5-heat', '星期 × 課程領域出席率熱力矩陣');
    var r5Tbl = '<table><thead><tr><th>學期節點</th><th>平均出席率</th><th>較平時變化</th></tr></thead><tbody>'
      + '<tr><td>開學適應週（1–2週）</td><td class="tabular">84%</td><td class="tabular">-7%</td></tr>'
      + '<tr><td>平時穩定週</td><td class="tabular">91%</td><td class="tabular">基準</td></tr>'
      + '<tr><td>期中／期末考週</td><td class="tabular">81%</td><td class="tabular">-10%</td></tr>'
      + '<tr><td>連假前後週</td><td class="tabular">85%</td><td class="tabular">-6%</td></tr></tbody></table>';
    var r5Note = '<strong>計算口徑與解讀：</strong>結合行事曆節點與社團領域建立校園課後行為節律圖譜，作為下學期排課星期與領域配置之實證依據。';

    return ''
      + '<div class="roster-meta-bar">'
      + '  <span class="tabular">' + (isDemo ? '目前顯示為跨 18 週模擬研究示範數據（100% 虛構，零真實個資）' : ('統計產生時間：' + esc(data.generatedAt || ''))) + '</span>'
      + '  <div style="display:flex;gap:8px;flex-wrap:wrap;">'
      + '    <button type="button" class="btn btn-sm" onclick="window._exportAnalyticsCsv(false)">下載統計原始 CSV</button>'
      + '    <button type="button" class="btn btn-sm" onclick="window._exportAnalyticsCsv(true)">下載去識別化研究 CSV</button>'
      + '    <button type="button" class="btn btn-primary btn-sm" onclick="window._printAnalytics()">列印 A4 統計摘要</button>'
      + '  </div>'
      + '</div>'
      + '<p class="section-heading" style="margin-top:8px;">營運與校安實務分析（A1–A4）</p>'
      + '<div style="display:flex;flex-direction:column;gap:14px;margin-bottom:24px;">'
      + moduleCard('A1', '缺席最終去向佔比分析', a1Chart, a1Tbl, a1Note)
      + moduleCard('A2', '跨單位交接破口熱點排行', a2Chart, a2Tbl, a2Note)
      + moduleCard('A3', '社團健康度與點名準時率', a3Chart, a3Tbl, a3Note)
      + moduleCard('A4', '校安黃金尋獲效率與負荷', a4Chart, a4Tbl, a4Note)
      + '</div>'
      + '<p class="section-heading">研究級教育大數據分析（R1–R5）</p>'
      + '<div style="display:flex;flex-direction:column;gap:14px;">'
      + moduleCard('R1', '家庭支持密度與高關懷早期識別', r1Chart, r1Tbl, r1Note)
      + moduleCard('R2', '社團與學扶班參與相關性 × 家長教養意象', r2Chart, r2Tbl, r2Note)
      + moduleCard('R3', '兒童自我管理與獨立轉場跨年級常模', r3Chart, r3Tbl, r3Note)
      + moduleCard('R4', '學生社團參與動機行為類型分群', r4Chart, r4Tbl, r4Note)
      + moduleCard('R5', '校園時間節律 × 課程領域行為圖譜', r5Chart, r5Tbl, r5Note)
      + '</div>';
  }

  function exportAnalyticsCsv(data, masked, schoolName) {
    var rows = (data && data.rawExportRows) || [];
    var headers = ['日期', '星期', '社團', '班級', masked ? '匿名代碼' : '姓名', '狀態', '尋獲單位', '聯絡家長狀態', '結案去向', '總尋獲耗時分鐘'];
    var idMap = {};
    var seq = 1;
    var lines = [headers.map(csvSafe).join(',')];
    rows.forEach(function (r) {
      var who = r.name;
      if (masked) {
        var key = r.className + '|' + r.name;
        if (!idMap[key]) idMap[key] = 'STU-' + String(seq++).padStart(3, '0');
        who = idMap[key];
      }
      lines.push([r.date, r.weekday, r.club, r.className, who, r.status, r.foundUnit, r.parentStatus, r.closingReason, r.totalMins].map(csvSafe).join(','));
    });
    var blob = new Blob(['\uFEFF' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = (schoolName || '') + '_課後社團分析資料' + (masked ? '_去識別化研究版' : '') + '.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  function buildAiQuarterlyPrompt(data, review, schoolName) {
    var s = (data && data.summary) || {};
    var th = (review && review.thresholds) || {};
    var topA1 = ((data && data.a1) || []).slice(0, 4).map(function (x) { return x.label + ' ' + x.count + '件'; }).join('、') || '尚無';
    var topA2 = ((data && data.a2) || []).slice(0, 4).map(function (x) { return x.unit + ' ' + x.count + '次'; }).join('、') || '尚無';
    var r4c = (data && data.r4 && data.r4.counts) || {};
    return [
      '請以「國小校安與教育數據分析顧問」身分，協助「' + (schoolName || '本校') + '」進行本季課後社團點名與追蹤系統的 3 個月滾動健檢（以下已完全去識別化，不含任何學生與教師個資）：',
      '',
      '【本季核心營運摘要】',
      '- 上次健檢日期：' + ((review && review.lastDate) || '未設定') + '（已滿 ' + ((review && review.daysSince) || 90) + ' 天）',
      '- 總追蹤案件數：' + (s.totalCases || 0) + ' 件｜平均尋獲耗時：' + (s.avgMins || 0) + ' 分鐘｜10 分鐘內尋獲率：' + (s.within10Rate || 100) + '%',
      '- 缺席主要去向（A1）：' + topA1,
      '- 跨單位交接熱點（A2）：' + topA2,
      '- 學生動機行為分群（R4）：穩定投入 ' + (r4c['穩定投入型'] || 0) + ' 人、轉場作息提醒 ' + (r4c['轉場作息需提醒型'] || 0) + ' 人、外部行程衝突 ' + (r4c['外部行程衝突型'] || 0) + ' 人、興趣動機待確認 ' + (r4c['興趣動機待確認型'] || 0) + ' 人、高關懷家庭支持 ' + (r4c['高關懷家庭支持關注型'] || 0) + ' 人',
      '',
      '【現行系統門檻】',
      '- 未點名逾時：' + (th.overdueMin || 15) + ' 分鐘｜前往社團逾時：' + (th.goingMin || 10) + ' 分鐘｜高風險出席率門檻：' + (th.riskRate || 70) + '%｜連續缺席預警：' + (th.consecWeeks || 2) + ' 週',
      '',
      '請幫我產出：',
      '1. 本季最值得優先改善的 3 個校安交接與行政痛點（附具體 SOP 建議）。',
      '2. 上述 4 項系統門檻是否有建議微調方向及理由。',
      '3. 針對「策略庫」5 種學生樣態，是否有更溫暖有效的課堂引導或親師溝通文案建議。',
      '4. 下季執行名冊健檢時要特別留意的高風險環節。'
    ].join('\n');
  }

  window.ClubAnalytics = {
    renderAnalyticsHtml: renderAnalyticsHtml,
    exportAnalyticsCsv: exportAnalyticsCsv,
    buildAiQuarterlyPrompt: buildAiQuarterlyPrompt
  };
})();
