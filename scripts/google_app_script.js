/**
 * @OnlyCurrentDoc
 */

// --- CẤU HÌNH ---
const START_OUTPUT_ROW = 20; // Dòng bắt đầu in kết quả

// --- 1. TẠO MENU ---
function onOpen() {
    const ui = SpreadsheetApp.getUi();
    ui.createMenu('🏆 BTC PICKLEBALL')
        .addItem('🚀 Tạo Lịch & Vòng Loại', 'main')
        .addSeparator()
        .addItem('🧹 Xóa kết quả cũ', 'clearOutput')
        .addToUi();
}

function clearOutput() {
    const sheet = SpreadsheetApp.getActiveSheet();
    const lastRow = sheet.getLastRow();
    if (lastRow >= START_OUTPUT_ROW) {
        sheet.getRange(START_OUTPUT_ROW, 1, lastRow - START_OUTPUT_ROW + 1, sheet.getLastColumn()).clear();
    }
}

// --- 2. HÀM CHÍNH ---
function main() {
    const ui = SpreadsheetApp.getUi();
    const sheet = SpreadsheetApp.getActiveSheet();

    // 1. Đọc dữ liệu Input
    let teamData;
    try {
        teamData = readTeamsFromTopArea(sheet, START_OUTPUT_ROW - 1);
    } catch (e) {
        ui.alert("Lỗi: " + e.message);
        return;
    }

    // 2. Hỏi số sân
    const response = ui.prompt('Cấu hình sân', 'Nhập số lượng sân thi đấu (1 - 4):', ui.ButtonSet.OK_CANCEL);

    if (response.getSelectedButton() == ui.Button.OK) {
        let numCourts = parseInt(response.getResponseText());
        if (isNaN(numCourts) || numCourts < 1) numCourts = 1;
        if (numCourts > 4) numCourts = 4;

        // 3. Xóa dữ liệu cũ
        const lastRow = sheet.getLastRow();
        if (lastRow >= START_OUTPUT_ROW) {
            sheet.getRange(START_OUTPUT_ROW, 1, (lastRow - START_OUTPUT_ROW + 100), 20).clear();
            sheet.getRange(START_OUTPUT_ROW, 1, (lastRow - START_OUTPUT_ROW + 100), 20).clearFormat();
        }

        // 4. In khung Bảng Xếp Hạng (trả về toạ độ các bảng đấu để dùng cho vòng sau)
        let scoreBoardInfo = printScoreBoardStructure(sheet, teamData, START_OUTPUT_ROW);
        let endOfScoreBoard = scoreBoardInfo.endRow;

        // 5. Tính toán vị trí Lịch thi đấu vòng bảng
        let scheduleHeaderRow = endOfScoreBoard + 2;
        let scheduleDataStartRow = scheduleHeaderRow + 2;

        // 6. Cập nhật công thức cho BXH (Thêm cột Thứ Hạng H)
        updateFormulasForScoreBoard(sheet, teamData, START_OUTPUT_ROW, scheduleDataStartRow);

        // 7. In Lịch Thi Đấu Vòng Bảng
        const scheduleData = calculateSchedule(numCourts, teamData);
        printSchedule(sheet, scheduleData, numCourts, scheduleHeaderRow);

        // 8. In Vòng Loại Trực Tiếp (Bán Kết - Chung Kết)
        let endOfSchedule = scheduleHeaderRow + scheduleData.length + 3;
        printKnockoutStage(sheet, endOfSchedule, scoreBoardInfo.tableRanges);

        ui.alert('✅ Hoàn tất! Các ô MÀU VÀNG là nơi bạn cần nhập liệu (Điểm số & Thứ hạng).');
    }
}

// --- 3. ĐỌC DỮ LIỆU INPUT ---
function readTeamsFromTopArea(sheet, maxRowInput) {
    const safeRange = Math.min(sheet.getLastRow(), maxRowInput);
    if (safeRange < 2) throw new Error("Chưa có dữ liệu đội (Hãy nhập từ dòng 2 đến dòng " + maxRowInput + ").");

    const data = sheet.getRange(2, 1, safeRange - 1, 4).getValues();

    let parsedData = {
        "SONG_KHOE": { "A": [], "B": [], "C": [] },
        "VUI_KHOE": { "A": [], "B": [], "C": [] }
    };
    let count = 0;

    data.forEach(row => {
        let name = row[1]; let id = row[2]; let group = row[3];
        if (!id || !group) return;
        id = id.toString().trim().toUpperCase();
        group = group.toString().trim().toUpperCase();

        let categoryKey = "";
        if (id.startsWith("S")) categoryKey = "SONG_KHOE";
        else if (id.startsWith("V")) categoryKey = "VUI_KHOE";

        if (categoryKey && parsedData[categoryKey][group]) {
            parsedData[categoryKey][group].push({ id: id, name: name });
            count++;
        }
    });

    if (count === 0) throw new Error("Không tìm thấy đội hợp lệ (Mã phải bắt đầu bằng S hoặc V).");
    return parsedData;
}

// --- 4. TÍNH TOÁN LỊCH VÒNG BẢNG ---
function calculateSchedule(numCourts, teamData) {
    const vkMatches = generateCategoryMatches(teamData["VUI_KHOE"], "VUI KHOẺ");
    const skMatches = generateCategoryMatches(teamData["SONG_KHOE"], "SỐNG KHOẺ");

    const maxRounds = 5;
    let interleavedMatches = [];

    for (let r = 1; r <= maxRounds; r++) {
        ['A', 'B', 'C'].forEach(group => {
            interleavedMatches.push(...vkMatches.filter(m => m.group === group && m.round === r));
            interleavedMatches.push(...skMatches.filter(m => m.group === group && m.round === r));
        });
    }
    return assignMatchesToCourts(interleavedMatches, numCourts);
}

function generateCategoryMatches(categoryData, categoryName) {
    let matches = [];
    for (let groupName in categoryData) {
        let teams = categoryData[groupName];
        if (teams.length >= 2) {
            let groupMatches = generateRoundRobin(teams);
            groupMatches.forEach(m => { m.category = categoryName; m.group = groupName; });
            matches.push(...groupMatches);
        }
    }
    return matches;
}

function generateRoundRobin(teamsInput) {
    let teams = [...teamsInput];
    let matches = [];
    if (teams.length % 2 !== 0) teams.push({id: "BYE", name: "Nghỉ"});
    const n = teams.length; const rounds = n - 1; const half = n / 2;

    for (let r = 0; r < rounds; r++) {
        for (let i = 0; i < half; i++) {
            let t1 = teams[i]; let t2 = teams[n - 1 - i];
            if (t1.id !== "BYE" && t2.id !== "BYE") {
                matches.push({ round: r + 1, team1: t1, team2: t2 });
            }
        }
        teams.splice(1, 0, teams.pop());
    }
    return matches;
}

function assignMatchesToCourts(matchQueue, numCourts) {
    let scheduleRows = [];
    let currentMatchIndex = 0;
    let matchId = 1;
    while (currentMatchIndex < matchQueue.length) {
        let match = matchQueue[currentMatchIndex];
        let courtIdx = (matchId - 1) % numCourts;
        scheduleRows.push({ stt: matchId, matchInfo: match, court: `Sân ${courtIdx + 1}` });
        matchId++; currentMatchIndex++;
    }
    return scheduleRows;
}

// --- 5. IN CẤU TRÚC BẢNG XẾP HẠNG ---
function printScoreBoardStructure(sheet, teamData, startRow) {
    let row = startRow;
    sheet.getRange(row, 1).setValue("I. BẢNG XẾP HẠNG VÒNG BẢNG").setFontWeight("bold").setFontSize(12).setFontColor("red");
    row++;

    // Lưu lại vị trí các bảng để dùng cho vòng bán kết (lookup)
    let tableRanges = {
        "VUI_KHOE": {},
        "SONG_KHOE": {}
    };

    const renderTable = (catKey, catName, grp) => {
        let teams = teamData[catKey][grp];
        if (!teams || teams.length === 0) return;

        sheet.getRange(row, 1).setValue(`${catName} - BẢNG ${grp}`).setFontWeight("bold").setBackground("#ffd966");
        // Thêm cột Thứ Hạng (H)
        const headers = [["Mã Đội", "Tên Đội", "Trận", "Thắng", "Thua", "Hiệu Số", "Điểm", "Thứ Hạng"]];
        sheet.getRange(row + 1, 1, 1, 8).setValues(headers).setFontWeight("bold").setBorder(true, true, true, true, true, true).setHorizontalAlignment("center");

        // In Mã và Tên đội
        let dataArr = [];
        teams.forEach(t => {
            dataArr.push([t.id, t.name, 0, 0, 0, 0, 0, ""]);
        });

        sheet.getRange(row + 2, 1, dataArr.length, 8).setValues(dataArr).setBorder(true, true, true, true, true, true);

        // Tô màu cột Thứ Hạng để nhắc người dùng nhập
        sheet.getRange(row + 2, 8, dataArr.length, 1).setBackground("#fff2cc").setFontStyle("italic");

        // Lưu toạ độ bảng (Dòng bắt đầu dữ liệu và Dòng kết thúc dữ liệu)
        tableRanges[catKey][grp] = {
            startRow: row + 2,
            endRow: row + 2 + dataArr.length - 1
        };

        row += (dataArr.length + 3);
    };

    renderTable("VUI_KHOE", "VUI KHOẺ", "A");
    renderTable("VUI_KHOE", "VUI KHOẺ", "B");
    renderTable("VUI_KHOE", "VUI KHOẺ", "C");
    renderTable("SONG_KHOE", "SỐNG KHOẺ", "A");
    renderTable("SONG_KHOE", "SỐNG KHOẺ", "B");
    renderTable("SONG_KHOE", "SỐNG KHOẺ", "C");

    return { endRow: row, tableRanges: tableRanges };
}

// --- 6. CẬP NHẬT CÔNG THỨC BXH (REVERT CÁCH TÍNH D, E, G + H MANUAL) ---
function updateFormulasForScoreBoard(sheet, teamData, startRow, schedStart) {
    let row = startRow + 1;

    const injectFormula = (catKey, grp) => {
        let teams = teamData[catKey][grp];
        if (!teams || teams.length === 0) return;

        row += 2;
        let startGroupRow = row;

        teams.forEach((t, index) => {
            let currentRow = row + index;
            let idCell = "A" + currentRow;

            // SỬ DỤNG DẤU CHẤM PHẨY (;) ĐỂ AN TOÀN TUYỆT ĐỐI
            // 1. Số Trận (C)
            let formulaTran = `=COUNTIFS($F$${schedStart}:$F$1000; ${idCell}; $K$${schedStart}:$K$1000; "<>") + COUNTIFS($H$${schedStart}:$H$1000; ${idCell}; $L$${schedStart}:$L$1000; "<>")`;

            // 2. Thắng (D) - Dùng phép nhân * để thay thế -- cho gọn và an toàn hơn
            // SUMPRODUCT((A=B) * (C>D) * ISNUMBER(C))
            let formulaThang = `=SUMPRODUCT(($F$${schedStart}:$F$1000=${idCell}) * ($K$${schedStart}:$K$1000 > $L$${schedStart}:$L$1000) * ISNUMBER($K$${schedStart}:$K$1000)) + SUMPRODUCT(($H$${schedStart}:$H$1000=${idCell}) * ($L$${schedStart}:$L$1000 > $K$${schedStart}:$K$1000) * ISNUMBER($L$${schedStart}:$L$1000))`;

            // 3. Thua (E) = Tổng Trận - Thắng
            let formulaThua = `=C${currentRow} - D${currentRow}`;

            // 4. Hiệu Số (F)
            let formulaHS = `=(SUMIF($F$${schedStart}:$F$1000; ${idCell}; $K$${schedStart}:$K$1000) + SUMIF($H$${schedStart}:$H$1000; ${idCell}; $L$${schedStart}:$L$1000)) - (SUMIF($F$${schedStart}:$F$1000; ${idCell}; $L$${schedStart}:$L$1000) + SUMIF($H$${schedStart}:$H$1000; ${idCell}; $K$${schedStart}:$K$1000))`;

            // 5. Điểm (G) = Thắng * 3
            let formulaDiem = `=D${currentRow} * 3`;

            // 6. Cột H (Thứ Hạng): ĐỂ TRỐNG ĐỂ NHẬP TAY

            sheet.getRange(currentRow, 3).setFormula(formulaTran);
            sheet.getRange(currentRow, 4).setFormula(formulaThang);
            sheet.getRange(currentRow, 5).setFormula(formulaThua);
            sheet.getRange(currentRow, 6).setFormula(formulaHS);
            sheet.getRange(currentRow, 7).setFormula(formulaDiem);
            sheet.getRange(currentRow, 8).setValue(""); // Xóa công thức cũ nếu có
        });

        // Conditional formatting cho Thứ Hạng (Tô màu khi nhập số 1, 2)
        let rangeRank = sheet.getRange(startGroupRow, 8, teams.length, 1);
        let rule1 = SpreadsheetApp.newConditionalFormatRule().whenNumberEqualTo(1).setBackground("#b6d7a8").setRanges([rangeRank]).build(); // Nhất
        let rule2 = SpreadsheetApp.newConditionalFormatRule().whenNumberEqualTo(2).setBackground("#f9cb9c").setRanges([rangeRank]).build(); // Nhì
        let rules = sheet.getConditionalFormatRules();
        rules.push(rule1, rule2);
        sheet.setConditionalFormatRules(rules);

        row += teams.length + 1;
    };

    injectFormula("VUI_KHOE", "A");
    injectFormula("VUI_KHOE", "B");
    injectFormula("VUI_KHOE", "C");
    injectFormula("SONG_KHOE", "A");
    injectFormula("SONG_KHOE", "B");
    injectFormula("SONG_KHOE", "C");
}

// --- 7. IN LỊCH VÒNG BẢNG ---
function printSchedule(sheet, schedule, numCourts, startRow) {
    let row = startRow;
    sheet.getRange(row, 1).setValue("II. LỊCH THI ĐẤU VÒNG BẢNG").setFontWeight("bold").setFontSize(12).setFontColor("blue");
    row++;

    const headers = ["STT", "Lượt/Vòng", "Hạng Mục", "Bảng", "Sân", "Đội 1 (Mã)", "VS", "Đội 2 (Mã)", "Tên Đội 1", "Tên Đội 2", "Điểm 1", "Điểm 2", "Kết Quả"];

    sheet.getRange(row, 1, 1, headers.length).setValues([headers])
        .setFontWeight("bold").setBackground("#4c8bf5").setFontColor("white").setHorizontalAlignment("center");

    let outputData = [];
    schedule.forEach(r => {
        let m = r.matchInfo;
        outputData.push([
            r.stt, `Block ${m.round}`, m.category, `Bảng ${m.group}`, r.court,
            m.team1.id, "VS", m.team2.id, m.team1.name, m.team2.name, "", "", ""
        ]);
    });

    if (outputData.length > 0) {
        sheet.getRange(row + 1, 1, outputData.length, headers.length).setValues(outputData);
        const range = sheet.getRange(row + 1, 1, outputData.length, headers.length);
        range.setBorder(true, true, true, true, true, true).setVerticalAlignment("middle");
        sheet.getRange(row + 1, 1, outputData.length, 8).setHorizontalAlignment("center");

        // TÔ MÀU VÀNG CHO CỘT ĐIỂM SỐ (K và L)
        sheet.getRange(row + 1, 11, outputData.length, 2)
            .setHorizontalAlignment("center")
            .setFontWeight("bold")
            .setFontColor("red")
            .setBackground("#fff2cc"); // Màu vàng nền nhập liệu

        // Xen kẽ màu
        for (let i = 0; i < outputData.length; i++) {
            if (i % 2 == 1) sheet.getRange(row + 1 + i, 1, 1, headers.length).setBackground("#f3f3f3");
        }
    }
}

// --- 8. IN VÒNG LOẠI TRỰC TIẾP (MỚI) ---
function printKnockoutStage(sheet, startRow, tableRanges) {
    let row = startRow;
    sheet.getRange(row, 1).setValue("III. VÒNG LOẠI TRỰC TIẾP (BÁN KẾT & CHUNG KẾT)").setFontWeight("bold").setFontSize(12).setFontColor("red");
    row++;

    // Hàm in vòng loại cho từng hạng mục
    const renderKnockoutForCategory = (catName, catKey) => {
        // 1. Tiêu đề
        sheet.getRange(row, 1).setValue(`HẠNG MỤC: ${catName}`).setFontWeight("bold").setBackground("#e06666").setFontColor("white");
        row++;

        // 2. Bảng tìm kiếm đội vào bán kết
        sheet.getRange(row, 1).setValue("HƯỚNG DẪN: Nhập thủ công Thứ hạng (1, 2) vào cột H ở trên để bảng này tự nhảy.").setFontStyle("italic").setFontColor("red");
        sheet.getRange(row + 1, 1, 1, 5).setValues([["Vị Trí", "Mã Đội", "Tên Đội", "Điểm", "Hiệu Số"]]).setFontWeight("bold").setBackground("#d9d2e9").setBorder(true,true,true,true,true,true);

        let ranges = tableRanges[catKey];
        if (!ranges["A"] || !ranges["B"] || !ranges["C"]) {
            sheet.getRange(row + 2, 1).setValue("Không đủ dữ liệu 3 bảng để tạo bán kết.");
            row += 4;
            return;
        }

        // Công thức lookup Nhất A, B, C (Tìm số 1 trong cột H)
        // Thêm IFERROR để tránh lỗi khi chưa nhập Rank
        const lookupFirst = (grp) => {
            let r = ranges[grp];
            let rangeFull = `$A$${r.startRow}:$H$${r.endRow}`;
            let rangeRank = `$H$${r.startRow}:$H$${r.endRow}`;
            let rangeName = `$B$${r.startRow}:$B$${r.endRow}`;
            let rangeID = `$A$${r.startRow}:$A$${r.endRow}`;
            let rangePt = `$G$${r.startRow}:$G$${r.endRow}`;
            let rangeDiff = `$F$${r.startRow}:$F$${r.endRow}`;

            return [
                `IFERROR(INDEX(${rangeID}; MATCH(1; ${rangeRank}; 0)); "")`,
                `IFERROR(INDEX(${rangeName}; MATCH(1; ${rangeRank}; 0)); "")`,
                `IFERROR(INDEX(${rangePt}; MATCH(1; ${rangeRank}; 0)); "")`,
                `IFERROR(INDEX(${rangeDiff}; MATCH(1; ${rangeRank}; 0)); "")`
            ];
        };

        // Công thức lookup Nhì (Tìm số 2 trong cột H)
        const lookupSecond = (grp) => {
            let r = ranges[grp];
            let rangeRank = `$H$${r.startRow}:$H$${r.endRow}`;
            let rangeName = `$B$${r.startRow}:$B$${r.endRow}`;
            let rangePt = `$G$${r.startRow}:$G$${r.endRow}`;
            let rangeDiff = `$F$${r.startRow}:$F$${r.endRow}`;

            return {
                name: `IFERROR(INDEX(${rangeName}; MATCH(2; ${rangeRank}; 0)); "")`,
                pt: `IFERROR(INDEX(${rangePt}; MATCH(2; ${rangeRank}; 0)); 0)`, // Điểm để 0 để tính toán max ko lỗi
                diff: `IFERROR(INDEX(${rangeDiff}; MATCH(2; ${rangeRank}; 0)); 0)`
            };
        };

        // Data rows
        let fA = lookupFirst("A");
        sheet.getRange(row + 2, 1).setValue("Nhất Bảng A (A1)");
        sheet.getRange(row + 2, 2).setFormula("=" + fA[0]);
        sheet.getRange(row + 2, 3).setFormula("=" + fA[1]);
        sheet.getRange(row + 2, 4).setFormula("=" + fA[2]);
        sheet.getRange(row + 2, 5).setFormula("=" + fA[3]);

        let fB = lookupFirst("B");
        sheet.getRange(row + 3, 1).setValue("Nhất Bảng B (B1)");
        sheet.getRange(row + 3, 2).setFormula("=" + fB[0]);
        sheet.getRange(row + 3, 3).setFormula("=" + fB[1]);
        sheet.getRange(row + 3, 4).setFormula("=" + fB[2]);
        sheet.getRange(row + 3, 5).setFormula("=" + fB[3]);

        let fC = lookupFirst("C");
        sheet.getRange(row + 4, 1).setValue("Nhất Bảng C (C1)");
        sheet.getRange(row + 4, 2).setFormula("=" + fC[0]);
        sheet.getRange(row + 4, 3).setFormula("=" + fC[1]);
        sheet.getRange(row + 4, 4).setFormula("=" + fC[2]);
        sheet.getRange(row + 4, 5).setFormula("=" + fC[3]);

        // Dòng Nhì Tốt Nhất
        let subRow = row + 6;
        sheet.getRange(subRow, 1).setValue("So sánh Nhì bảng:").setFontStyle("italic");
        sheet.getRange(subRow, 2).setValue("Nhì A");
        sheet.getRange(subRow + 1, 2).setValue("Nhì B");
        sheet.getRange(subRow + 2, 2).setValue("Nhì C");

        let sA = lookupSecond("A");
        let sB = lookupSecond("B");
        let sC = lookupSecond("C");

        sheet.getRange(subRow, 3).setFormula("=" + sA.name); sheet.getRange(subRow, 4).setFormula("=" + sA.pt); sheet.getRange(subRow, 5).setFormula("=" + sA.diff);
        sheet.getRange(subRow+1, 3).setFormula("=" + sB.name); sheet.getRange(subRow+1, 4).setFormula("=" + sB.pt); sheet.getRange(subRow+1, 5).setFormula("=" + sB.diff);
        sheet.getRange(subRow+2, 3).setFormula("=" + sC.name); sheet.getRange(subRow+2, 4).setFormula("=" + sC.pt); sheet.getRange(subRow+2, 5).setFormula("=" + sC.diff);

        // Tính điểm quy đổi
        sheet.getRange(subRow, 6).setFormula(`=D${subRow}*1000 + E${subRow}`);
        sheet.getRange(subRow+1, 6).setFormula(`=D${subRow+1}*1000 + E${subRow+1}`);
        sheet.getRange(subRow+2, 6).setFormula(`=D${subRow+2}*1000 + E${subRow+2}`);
        sheet.getRange(subRow+3, 6).setFormula(`=MAX(F${subRow}:F${subRow+2})`);

        // Top 4 - Nhì Tốt Nhất
        sheet.getRange(row + 5, 1).setValue("Nhì Tốt Nhất");
        let rangeSubName = `C${subRow}:C${subRow+2}`;
        let rangeSubScore = `F${subRow}:F${subRow+2}`;
        let maxScoreCell = `F${subRow+3}`;

        sheet.getRange(row + 5, 3).setFormula(`=INDEX(${rangeSubName}; MATCH(${maxScoreCell}; ${rangeSubScore}; 0))`);
        sheet.getRange(row + 5, 2).setValue("(Xem bảng phụ)");
        sheet.getRange(row + 5, 4).setFormula(`=INDEX(D${subRow}:D${subRow+2}; MATCH(${maxScoreCell}; ${rangeSubScore}; 0))`);
        sheet.getRange(row + 5, 5).setFormula(`=INDEX(E${subRow}:E${subRow+2}; MATCH(${maxScoreCell}; ${rangeSubScore}; 0))`);

        sheet.getRange(row + 2, 1, 4, 5).setBorder(true,true,true,true,true,true).setHorizontalAlignment("center");

        row = subRow + 5;

        // 3. Lịch thi đấu Bán Kết & Chung Kết
        sheet.getRange(row, 1, 1, 10).setValues([["Trận", "Vòng", "Đội 1", "", "VS", "", "Đội 2", "Điểm 1", "Điểm 2", "Ghi Chú"]]).setFontWeight("bold").setBackground("#4c8bf5").setFontColor("white").setHorizontalAlignment("center");

        let koMatches = [
            ["BK1", "Bán Kết 1", "Nhất ...", "", "VS", "", "Nhất/Nhì ...", "", "", "Bốc thăm: Cùng bảng không gặp nhau"],
            ["BK2", "Bán Kết 2", "Nhất ...", "", "VS", "", "Nhất/Nhì ...", "", "", "Bốc thăm"],
            ["H3", "Tranh Hạng 3", "Thua BK1", "", "VS", "", "Thua BK2", "", "", "Đánh 3 thắng 2"],
            ["CK", "CHUNG KẾT", "Thắng BK1", "", "VS", "", "Thắng BK2", "", "", "Đánh 3 thắng 2"]
        ];

        sheet.getRange(row + 1, 1, 4, 10).setValues(koMatches);
        sheet.getRange(row + 1, 1, 4, 10).setBorder(true,true,true,true,true,true).setVerticalAlignment("middle").setHorizontalAlignment("center");

        // TÔ MÀU VÀNG CHO CỘT ĐIỂM SỐ TRẬN LOẠI TRỰC TIẾP
        sheet.getRange(row + 1, 8, 4, 2)
            .setFontWeight("bold")
            .setFontColor("red")
            .setBackground("#fff2cc"); // Màu vàng nền nhập liệu

        row += 6;
    };

    renderKnockoutForCategory("VUI KHOẺ", "VUI_KHOE");
    renderKnockoutForCategory("SỐNG KHOẺ", "SONG_KHOE");
}