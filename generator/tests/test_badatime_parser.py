from generate_data import parse_badatime_month_html


def test_parse_badatime_unclosed_tr_splits_days_correctly():
    sample_html = """
    <table>
    <tr align="center" bgcolor="#ffffff">
      <td><b>1</b><br><font>4.27</font></td>
      <td align="left">06:08 (213) <font color="#FF0000">▲+100</font></td>
      <td align="left">12:18 (52) <font color="#0000FF">▼-161</font></td>
    <tr align="center" bgcolor="#ffffff">
      <td><b>2</b><br><font>4.28</font></td>
      <td align="left">00:50 (78) <font color="#0000FF">▼-166</font></td>
      <td align="left">06:55 (224) <font color="#FF0000">▲+146</font></td>
    </table>
    <div>09:99 (999) <font>▲+999</font></div>
    """
    parsed = parse_badatime_month_html(sample_html, 2027, 6)
    assert len(parsed) == 2
    assert len(parsed["2027-06-01"]) == 2
    assert len(parsed["2027-06-02"]) == 2
    assert parsed["2027-06-01"][0]["time"] == "06:08"
    assert parsed["2027-06-02"][0]["time"] == "00:50"


def test_parse_badatime_nbsp_and_negative_levels():
    sample_html = """
    <table>
    <tr align="center" bgcolor="#ffffff">
      <td><b>5</b><br><font>5.1</font></td>
      <td align="left">09:35 (280) <font color="#FF0000">▲+198</font><br>22:29 (368) <font color="#FF0000">▲+362</font></td>
      <td align="left">04:10 (&nbsp;82) <font color="#0000FF">▼-276</font><br>15:55 (&nbsp;&nbsp;6) <font color="#0000FF">▼-274</font></td>
    <tr align="center" bgcolor="#ffffff">
      <td><b>6</b><br><font>5.2</font></td>
      <td align="left">10:15 (370) <font color="#FF0000">▲+373</font></td>
      <td align="left">16:30 (&nbsp;-3) <font color="#0000FF">▼-373</font></td>
    </table>
    """
    parsed = parse_badatime_month_html(sample_html, 2027, 6)
    assert len(parsed["2027-06-05"]) == 4
    levels5 = [e["level_cm"] for e in parsed["2027-06-05"]]
    assert levels5 == [82, 280, 6, 368]
    assert parsed["2027-06-06"][1]["level_cm"] == -3
