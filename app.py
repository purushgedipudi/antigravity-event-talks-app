import urllib.request
import xml.etree.ElementTree as ET
import re
import time
from bs4 import BeautifulSoup
from flask import Flask, render_template, jsonify, request

app = Flask(__name__)

# Simple in-memory cache
feed_cache = {
    "data": [],
    "last_fetched": 0,
    "ttl": 600  # Cache TTL in seconds (10 minutes)
}

FEED_URL = "https://docs.cloud.google.com/feeds/bigquery-release-notes.xml"

def fetch_and_parse_feed():
    try:
        headers = {'User-Agent': 'Mozilla/5.0'}
        req = urllib.request.Request(FEED_URL, headers=headers)
        with urllib.request.urlopen(req, timeout=10) as response:
            xml_data = response.read()
        
        root = ET.fromstring(xml_data)
        ns = {'atom': 'http://www.w3.org/2005/Atom'}
        updates = []
        
        for entry in root.findall('atom:entry', ns):
            date_elm = entry.find('atom:title', ns)
            date_str = date_elm.text if date_elm is not None else "Unknown Date"
            
            updated_elm = entry.find('atom:updated', ns)
            updated_str = updated_elm.text if updated_elm is not None else ""
            
            link = entry.find("atom:link[@rel='alternate']", ns)
            if link is None:
                link = entry.find("atom:link", ns)
            link_href = link.attrib.get('href', '') if link is not None else ""
            
            content_elm = entry.find('atom:content', ns)
            content_html = content_elm.text if content_elm is not None else ""
            
            # Parse HTML content into sections by <h3> tags
            soup = BeautifulSoup(content_html, 'html.parser')
            headers_tags = soup.find_all('h3')
            
            # Extract entry ID
            id_elm = entry.find('atom:id', ns)
            base_id = id_elm.text if id_elm is not None else str(hash(date_str))
            
            if not headers_tags:
                text_content = soup.get_text().strip()
                text_content = re.sub(r'\s+', ' ', text_content)
                updates.append({
                    'date': date_str,
                    'type': 'Update',
                    'html': content_html,
                    'text': text_content,
                    'link': link_href,
                    'id': base_id
                })
            else:
                for idx, h3 in enumerate(headers_tags):
                    update_type = h3.get_text().strip()
                    
                    # Gather siblings until next <h3>
                    sibling_html = []
                    sibling_text_parts = []
                    curr = h3.next_sibling
                    while curr and curr.name != 'h3':
                        if curr.name:
                            sibling_html.append(str(curr))
                            sibling_text_parts.append(curr.get_text())
                        elif isinstance(curr, str) and curr.strip():
                            sibling_html.append(curr)
                            sibling_text_parts.append(curr)
                        curr = curr.next_sibling
                    
                    html_content = "".join(sibling_html).strip()
                    text_content = " ".join(sibling_text_parts).strip()
                    text_content = re.sub(r'\s+', ' ', text_content)
                    
                    update_id = f"{base_id}#update_{idx}"
                    
                    updates.append({
                        'date': date_str,
                        'type': update_type,
                        'html': html_content,
                        'text': text_content,
                        'link': link_href,
                        'id': update_id
                    })
        
        return updates, None
    except Exception as e:
        return [], str(e)

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/api/releases')
def get_releases():
    force_refresh = request.args.get('refresh', 'false').lower() == 'true'
    current_time = time.time()
    
    # Check if cache is valid and refresh not forced
    if feed_cache['data'] and not force_refresh and (current_time - feed_cache['last_fetched'] < feed_cache['ttl']):
        return jsonify({
            'success': True,
            'source': 'cache',
            'last_updated': time.strftime('%Y-%m-%d %H:%M:%S', time.localtime(feed_cache['last_fetched'])),
            'data': feed_cache['data']
        })
    
    # Fetch fresh data
    data, error = fetch_and_parse_feed()
    if error:
        # If fetch fails but we have stale cache, fall back to cache
        if feed_cache['data']:
            return jsonify({
                'success': True,
                'source': 'stale-cache-fallback',
                'error_detail': f"Fetch failed: {error}. Used cached data.",
                'last_updated': time.strftime('%Y-%m-%d %H:%M:%S', time.localtime(feed_cache['last_fetched'])),
                'data': feed_cache['data']
            })
        return jsonify({
            'success': False,
            'error': f"Failed to fetch release notes: {error}"
        }), 500
        
    feed_cache['data'] = data
    feed_cache['last_fetched'] = current_time
    
    return jsonify({
        'success': True,
        'source': 'live',
        'last_updated': time.strftime('%Y-%m-%d %H:%M:%S', time.localtime(current_time)),
        'data': data
    })

if __name__ == '__main__':
    app.run(debug=True, host='127.0.0.1', port=5000)
