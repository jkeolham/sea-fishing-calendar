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
