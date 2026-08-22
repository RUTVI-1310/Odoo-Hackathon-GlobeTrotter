import os
import re
import subprocess

def test_queries():
    queries_dir = "queries"
    test_sql = []
    
    for filename in os.listdir(queries_dir):
        if not filename.endswith('.sql'):
            continue
            
        filepath = os.path.join(queries_dir, filename)
        with open(filepath, 'r') as f:
            content = f.read()
            
        # Split by "-- Name:"
        blocks = content.split('-- Name: ')
        for block in blocks[1:]:
            lines = block.strip().split('\n')
            name = lines[0].strip()
            # Extract query (ignoring params comment)
            query_lines = [l for l in lines[1:] if not l.startswith('--')]
            query = '\n'.join(query_lines).strip()
            
            if not query:
                continue
                
            # If query has a trailing semicolon, remove it for the PREPARE statement format
            if query.endswith(';'):
                query = query[:-1]
                
            # Add to test script
            test_sql.append(f"\\echo 'Testing query: {name}'")
            test_sql.append(f"PREPARE test_{name} AS\n{query};")
            test_sql.append(f"DEALLOCATE test_{name};")
            test_sql.append("")
            
    # Write the compiled test script
    with open('test_script.sql', 'w') as f:
        f.write("\n".join(test_sql))

if __name__ == '__main__':
    test_queries()
    print("Generated test_script.sql")
