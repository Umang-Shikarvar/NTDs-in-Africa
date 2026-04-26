import json
import os

def extract_plotly_graphs(notebook_path, output_dir):
    with open(notebook_path, 'r', encoding='utf-8') as f:
        nb = json.load(f)

    charts = {}
    chart_counter = 1

    for cell in nb.get('cells', []):
        if cell.get('cell_type') == 'code':
            for output in cell.get('outputs', []):
                if 'data' in output and 'application/vnd.plotly.v1+json' in output['data']:
                    plotly_data = output['data']['application/vnd.plotly.v1+json']
                    chart_id = f'chart_{chart_counter}'
                    charts[chart_id] = plotly_data
                    chart_counter += 1

    os.makedirs(output_dir, exist_ok=True)

    # Write charts.json (for server environments)
    with open(os.path.join(output_dir, 'charts.json'), 'w', encoding='utf-8') as f:
        json.dump(charts, f)

    # Write charts.js (for file:// environments)
    js_payload = json.dumps(charts, ensure_ascii=False)
    with open(os.path.join(output_dir, 'charts.js'), 'w', encoding='utf-8') as f:
        f.write(f'window.CHARTS_DATA = {js_payload};\n')

    print(f"Extracted {len(charts)} Plotly graphs to {output_dir}/charts.json and charts.js")

if __name__ == '__main__':
    extract_plotly_graphs('wa.ipynb', 'assets')
