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
    var validPts = (points || []).filter(function (pt) {
      return pt.attendanceRate !== null && pt.attendanceRate !== undefined && pt.retention !== null && pt.retention !== undefined;
    });
    if (!validPts.length) {
      return '<div style="padding:28px 16px;color:#4B5B65;font-size:13px;text-align:center;background:#F8FAFB;border:1px dashed #DCE3E8;border-radius:8px;">尚無點名紀錄，待社團完成點名後自動繪製分佈圖</div>';
    }
    var w = 440, h = 232;
    var px = 48, py = 20, pw = 360, ph = 172;
    var midX = px + pw * 0.72; // 出席率 85%
    var midY = py + ph * 0.4;  // 留存率 85%
    var dots = validPts.map(function (pt, idx) {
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
      + '<text x="' + (px + pw - 6) + '" y="' + (py + 14) + '" font-size="10" text-anchor="end" fill="' + C.moss + '">出席穩定區</text>'
      + '<text x="' + (px + 6) + '" y="' + (py + ph - 6) + '" font-size="10" fill="' + C.lava + '">需多加留意</text>'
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
        if (val === null || val === undefined) {
          return '<rect x="' + (labelW + j * cellW + 2) + '" y="' + (y + 2) + '" width="' + (cellW - 4) + '" height="' + (cellH - 4) + '" rx="4" fill="#F4F6F7" stroke="' + C.white + '" stroke-width="1"/>'
            + '<text x="' + (labelW + j * cellW + cellW / 2) + '" y="' + (y + 21) + '" font-size="12" font-weight="500" text-anchor="middle" fill="#94A3B8">-</text>';
        }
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

  // ===== 三位一體模組外框（圖表＋明細表＋統計說明） =====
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
    var a1Note = '<strong>統計說明：</strong>統計選定期間內所有有效缺席案件的最終去向比例。若「臨時請假未通報」或「校內他班忘記來」比例偏高，建議優先加強校內各單位放學交接提醒。';

    // A2
    var a2Chart = svgHBar((data.a2 || []).map(function (x) {
      return { label: x.unit, value: x.count, display: x.count + ' 次', color: C.ochre };
    }), 'a2-bar', '常見尋獲地點與交接提醒排行', C.ochre);
    var a2Tbl = '<table><thead><tr><th>單位名稱</th><th>次數</th></tr></thead><tbody>'
      + ((data.a2 || []).length ? data.a2.map(function (x) {
        return '<tr><td>' + esc(x.unit) + '</td><td class="tabular">' + x.count + '</td></tr>';
      }).join('') : '<tr><td colspan="2" style="color:#4B5B65;">尚無交接尋獲紀錄</td></tr>') + '</tbody></table>';
    var a2Note = '<strong>統計說明：</strong>統計學生未進社團時最常找到人的校內單位，以及安親班誤接次數，方便學務處與相關單位協調放學交接時間。';

    // A3
    var a3Chart = svgQuadrantScatter(data.a3 || [], 'a3-quad', '各社團出席與留存分佈圖');
    var a3Tbl = '<table><thead><tr><th>社團</th><th>留存率</th><th>出席率</th><th>準時點名</th></tr></thead><tbody>'
      + ((data.a3 || []).length ? data.a3.map(function (x) {
        var retTxt = (x.retention === null || x.retention === undefined) ? '-' : (x.retention + '%');
        var attTxt = (x.attendanceRate === null || x.attendanceRate === undefined) ? '<span style="color:#94A3B8;">尚無紀錄</span>' : (x.attendanceRate + '%');
        var otTxt = (x.onTimeRate === null || x.onTimeRate === undefined) ? '<span style="color:#94A3B8;">尚無紀錄</span>' : (x.onTimeRate + '%');
        return '<tr><td>' + esc(x.name) + '</td><td class="tabular">' + retTxt + '</td><td class="tabular">' + attTxt + '</td><td class="tabular">' + otTxt + '</td></tr>';
      }).join('') : '<tr><td colspan="4" style="color:#4B5B65;text-align:center;">本期尚無啟用社團</td></tr>') + '</tbody></table>';
    var a3Note = '<strong>統計說明：</strong>僅統計本所選期別社團。留存率為目前在籍人數除以總報名人數；準時點名為開課 15 分鐘內完成點名的比例。尚未有該期間點名場次的社團顯示「尚無紀錄」。';

    // A4
    var a4Trend = (Array.isArray(data.weeklyMins) && data.weeklyMins.length >= 2)
      ? data.weeklyMins
      : (isDemo ? [
          { week: '第1週', mins: 11.4 }, { week: '第4週', mins: 9.2 },
          { week: '第8週', mins: 7.6 }, { week: '第12週', mins: 6.4 }, { week: '本週', mins: s.avgMins || 6.0 }
        ] : null);
    var a4Chart = a4Trend
      ? svgLineChart(
          [{ name: '平均尋獲時間（分）', color: C.fjord, values: a4Trend.map(function (w) { return w.mins; }) }],
          a4Trend.map(function (w) { return w.week; }), 'a4-line', '各週平均尋獲時間', 16, '分'
        )
      : '<div style="padding:28px 16px;color:#4B5B65;font-size:13px;text-align:center;background:#F8FAFB;border:1px dashed #DCE3E8;border-radius:8px;">待累積滿 2 週以上點名紀錄後，自動繪製各週平均尋獲時間折線圖</div>';
    var avgMinsTxt = (s.avgMins === null || s.avgMins === undefined) ? '<span style="color:#94A3B8;">尚無紀錄</span>' : (s.avgMins + ' 分鐘');
    var within10Txt = (s.within10Rate === null || s.within10Rate === undefined) ? '<span style="color:#94A3B8;">尚無紀錄</span>' : (s.within10Rate + '%');
    var a4Tbl = '<table><thead><tr><th>項目／星期</th><th>統計</th></tr></thead><tbody>'
      + '<tr><td>總追蹤案件數</td><td class="tabular">' + s.totalCases + ' 件</td></tr>'
      + '<tr><td>平均尋獲時間</td><td class="tabular">' + avgMinsTxt + '</td></tr>'
      + '<tr><td>10 分鐘內找到比例</td><td class="tabular">' + within10Txt + '</td></tr>'
      + (s.weekdayLoad || []).map(function (w) { return '<tr><td>' + esc(w.day) + '案件量</td><td class="tabular">' + w.count + ' 件</td></tr>'; }).join('')
      + '</tbody></table>';
    var a4Note = '<strong>統計說明：</strong>呈現放學時段協尋學生的平均處理時間，以及星期一至星期五的案件分佈，作為安排值班人力的參考。';

    // R1
    var r1High = (data.r1 || []).filter(function (x) { return x.level === '高關注'; }).length;
    var r1Mid = (data.r1 || []).filter(function (x) { return x.level !== '高關注'; }).length;
    var r1Chart = svgHBar([
      { label: '優先關懷名單', value: r1High, display: r1High + ' 人', color: C.lava },
      { label: '持續留意名單', value: r1Mid, display: r1Mid + ' 人', color: C.ochre }
    ], 'r1-bar', '學生關懷提醒人數統計', C.lava);
    var r1Tbl = '<table><thead><tr><th>學生（點選看詳細資訊）</th><th>缺席</th><th>未接比例</th><th>提醒等級</th></tr></thead><tbody>'
      + ((data.r1 || []).length ? data.r1.map(function (x) {
        return '<tr><td><button type="button" class="trk-student-btn" style="color:#1F3F49;font-weight:600;text-decoration:underline;" onclick="window._openTrajectory(\'' + esc(x.className) + '\',\'' + esc(x.name) + '\')">' + esc(x.className) + ' ' + esc(x.name) + '</button></td>'
          + '<td class="tabular">' + x.absences + '</td><td class="tabular">' + x.missRate + '%</td>'
          + '<td><span class="badge ' + (x.level === '高關注' ? 'badge-danger' : 'badge-warning') + '">' + esc(x.level) + '</span></td></tr>';
      }).join('') : '<tr><td colspan="4" style="color:#4B5B65;">目前無達關懷提醒門檻之學生</td></tr>') + '</tbody></table>';
    var r1Note = '<strong>統計說明：</strong>綜合未請假缺席次數、家長聯絡未接比例與曾自行返家紀錄整理而成。點擊學生姓名可查看聯絡方式與協助建議，此名單僅供行政與導師提早關懷聯繫使用。';

    // R2
    var r2 = data.r2 || { both: 0, clubOnly: 0, sfOnly: 0 };
    var r2Chart = svgDonut([
      { label: '同時參加學扶＋社團', value: r2.both, color: C.fjord },
      { label: '僅參加課後社團', value: r2.clubOnly, color: C.moss },
      { label: '僅參加學習扶助', value: r2.sfOnly, color: C.ochre }
    ], 'r2-donut', '社團與學習扶助班參與分佈');
    var r2Exam = data.r2Exam || (isDemo ? { normalLeave: 6, examLeave: 18, prefStudy: 62 } : null);
    var r2Tbl = '<table><thead><tr><th>統計項目</th><th>數值</th></tr></thead><tbody>'
      + '<tr><td>同時參加學扶與社團</td><td class="tabular">' + r2.both + ' 人</td></tr>'
      + '<tr><td>僅參加課後社團</td><td class="tabular">' + r2.clubOnly + ' 人</td></tr>'
      + '<tr><td>僅參加學習扶助班</td><td class="tabular">' + r2.sfOnly + ' 人</td></tr>'
      + (r2Exam ? ('<tr><td>段考週請假增加幅度</td><td class="tabular">+' + Math.max(0, r2Exam.examLeave - r2Exam.normalLeave) + '%</td></tr>'
      + '<tr><td>時段重疊時優先選學扶比例</td><td class="tabular">' + r2Exam.prefStudy + '%</td></tr>') : '') + '</tbody></table>';
    var r2Note = '<strong>統計說明：</strong>依本期在籍名冊整理同時參加學習扶助班與課後社團的人數分佈，協助學校掌握學生課後安排與親師溝通重點。';

    // R3
    var r3Series = (Array.isArray(data.r3Series) && data.r3Series.length)
      ? data.r3Series
      : (isDemo ? [
          { name: '低年級（一二）', color: C.lava, values: [68, 76, 84, 89, 92] },
          { name: '中年級（三四）', color: C.iceblue, values: [81, 86, 91, 93, 95] },
          { name: '高年級（五六）', color: C.moss, values: [90, 93, 96, 97, 98] }
        ] : null);
    var r3Chart = r3Series
      ? svgLineChart(r3Series, ['第1週', '第4週', '第8週', '第12週', '第18週'], 'r3-line', '各年段準時進班比例趨勢', 100, '%')
      : '<div style="padding:28px 16px;color:#4B5B65;font-size:13px;text-align:center;background:#F8FAFB;border:1px dashed #DCE3E8;border-radius:8px;">待累積滿 4 週點名紀錄後，自動呈現各年段準時進班比例趨勢</div>';
    var r3Tbl = r3Series
      ? ('<table><thead><tr><th>年段</th><th>開學初期</th><th>穩定後平均</th><th>進步幅度</th></tr></thead><tbody>'
        + r3Series.map(function (sr) {
          var early = sr.values[0], late = sr.values[sr.values.length - 1];
          return '<tr><td>' + esc(sr.name) + '</td><td class="tabular">' + early + '%</td><td class="tabular">' + late + '%</td><td class="tabular">+' + (late - early) + '%</td></tr>';
        }).join('') + '</tbody></table>')
      : '<table><thead><tr><th>年段</th><th>狀態</th></tr></thead><tbody><tr><td colspan="2" style="color:#4B5B65;text-align:center;">尚在初期累積階段</td></tr></tbody></table>';
    var r3Note = '<strong>統計說明：</strong>扣除已請假學生後，能準時自行前往社團教室的比例。可觀察低、中、高年級適應速度，作為開學初期安排放學引導週數的參考。';

    // R4
    var r4c = (data.r4 && data.r4.counts) || {};
    var r4Items = [
      { label: '穩定投入型', value: r4c['穩定投入型'] || 0, color: C.moss },
      { label: '轉場作息需提醒型', value: r4c['轉場作息需提醒型'] || 0, color: C.iceblue },
      { label: '外部行程衝突型', value: r4c['外部行程衝突型'] || 0, color: C.ochre },
      { label: '興趣動機待確認型', value: r4c['興趣動機待確認型'] || 0, color: C.fjordMid },
      { label: '高關懷家庭支持關注型', value: r4c['高關懷家庭支持關注型'] || 0, color: C.lava }
    ];
    var r4Chart = svgDonut(r4Items, 'r4-donut', '學生出席情形分類');
    var r4Tbl = '<table><thead><tr><th>出席類型</th><th>人數</th><th>範例學生</th></tr></thead><tbody>'
      + r4Items.map(function (it) {
        var sample = ((data.r4 && data.r4.lists && data.r4.lists[it.label]) || []).slice(0, 3).join('、') || '-';
        return '<tr><td>' + esc(it.label) + '</td><td class="tabular">' + it.value + '</td><td style="font-size:12px;">' + esc(sample) + '</td></tr>';
      }).join('') + '</tbody></table>';
    var r4Note = '<strong>統計說明：</strong>僅針對所選期間內「已有點名紀錄之社團」學生進行分類（目前涵蓋 ' + (data.evaluatedStudentCount || 0) + ' 人），尚未開課點名的社團不強行計入；當學生累積兩次以上缺席時，點選學生姓名即可查看對應建議。';

    // R5
    var hmRows = (Array.isArray(data.r5Rows) && data.r5Rows.length) ? data.r5Rows : (isDemo ? ['體育動態', '音樂表演', '藝文靜態', '科技知性'] : null);
    var hmCols = ['週一', '週二', '週三', '週四', '週五'];
    var hmMat = (Array.isArray(data.r5Matrix) && data.r5Matrix.length) ? data.r5Matrix : (isDemo ? [
      [94, 92, 88, 93, 86],
      [91, 95, 89, 90, 84],
      [89, 90, 86, 92, 82],
      [93, 91, 87, 89, 80]
    ] : null);
    var r5Chart = (hmRows && hmMat)
      ? svgHeatmap(hmRows, hmCols, hmMat, 'r5-heat', '各星期與課程類別出席率')
      : '<div style="padding:28px 16px;color:#4B5B65;font-size:13px;text-align:center;background:#F8FAFB;border:1px dashed #DCE3E8;border-radius:8px;">待累積社團點名紀錄後，自動呈現各星期與課程類別出席率</div>';
    var r5Tbl = (isDemo || (data.r5Nodes && data.r5Nodes.length))
      ? ('<table><thead><tr><th>學期時段</th><th>平均出席率</th><th>較平時變化</th></tr></thead><tbody>'
        + '<tr><td>開學適應週（1–2週）</td><td class="tabular">84%</td><td class="tabular">-7%</td></tr>'
        + '<tr><td>平時穩定週</td><td class="tabular">91%</td><td class="tabular">基準</td></tr>'
        + '<tr><td>期中／期末考週</td><td class="tabular">81%</td><td class="tabular">-10%</td></tr>'
        + '<tr><td>連假前後週</td><td class="tabular">85%</td><td class="tabular">-6%</td></tr></tbody></table>')
      : '<table><thead><tr><th>統計範圍</th><th>數值</th></tr></thead><tbody>'
        + '<tr><td>已納入點名場次</td><td class="tabular">' + (data.attendedSessions || 0) + ' 場</td></tr>'
        + '<tr><td>無紀錄格子標示</td><td>顯示「-」代表該星期尚未開課點名</td></tr></tbody></table>';
    var r5Note = '<strong>統計說明：</strong>依真實點名紀錄即時計算各星期與課程類別的平均出席率（尚未開課點名的星期顯示「-」），作為後續開班與排課時間的參考。';

    var termSelHtml = (!isDemo && Array.isArray(data.availableTerms) && data.availableTerms.length)
      ? '<select class="select" style="width:auto;min-width:155px;padding:4px 10px;font-size:13px;" onchange="window._changeAnalyticsTerm(this.value)">'
        + data.availableTerms.map(function (tn) {
          return '<option value="' + esc(tn) + '"' + (tn === data.selectedTerm ? ' selected' : '') + '>' + esc(tn) + '</option>';
        }).join('') + '</select>'
      : '';

    return ''
      + '<div class="roster-meta-bar">'
      + '  <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">'
      + termSelHtml
      + '    <span class="tabular">' + (isDemo ? '目前顯示為跨 18 週模擬示範數據（全數虛構，不含真實個資）' : ('統計更新時間：' + esc(data.generatedAt || ''))) + '</span>'
      + '  </div>'
      + '  <div style="display:flex;gap:8px;flex-wrap:wrap;">'
      + (!isDemo ? '<button type="button" class="btn btn-sm" onclick="window._refreshAnalytics()">重新整理</button>' : '')
      + '    <button type="button" class="btn btn-sm" onclick="window._exportAnalyticsCsv(false)">匯出統計明細（CSV）</button>'
      + '    <button type="button" class="btn btn-sm" onclick="window._exportAnalyticsCsv(true)">匯出匿名統計表（CSV）</button>'
      + '    <button type="button" class="btn btn-primary btn-sm" onclick="window._printAnalytics()">列印 A4 統計摘要</button>'
      + '  </div>'
      + '</div>'
      + '<p class="section-heading" style="margin-top:8px;">日常點名與校安統計</p>'
      + '<div style="display:flex;flex-direction:column;gap:14px;margin-bottom:24px;">'
      + moduleCard('A1', '缺席原因與去向統計', a1Chart, a1Tbl, a1Note)
      + moduleCard('A2', '常見尋獲地點與交接提醒排行', a2Chart, a2Tbl, a2Note)
      + moduleCard('A3', '各社團出席與點名準時情形', a3Chart, a3Tbl, a3Note)
      + moduleCard('A4', '協尋處理時間與各日案件量', a4Chart, a4Tbl, a4Note)
      + '</div>'
      + '<p class="section-heading">學期趨勢與學生關懷參考</p>'
      + '<div style="display:flex;flex-direction:column;gap:14px;">'
      + moduleCard('R1', '需優先關懷與親師聯繫名單', r1Chart, r1Tbl, r1Note)
      + moduleCard('R2', '社團與學習扶助班參與情形', r2Chart, r2Tbl, r2Note)
      + moduleCard('R3', '各年段準時進班趨勢', r3Chart, r3Tbl, r3Note)
      + moduleCard('R4', '學生出席情形分類', r4Chart, r4Tbl, r4Note)
      + moduleCard('R5', '各星期與課程類別出席情形', r5Chart, r5Tbl, r5Note)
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
