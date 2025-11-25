"""
Python Bridge Script
Allows Node.js to call Python functions with JSON input/output
"""
import sys
import json
import importlib.util
import os

def load_module(module_name):
    """Dynamically load a Python module"""
    script_dir = os.path.dirname(os.path.abspath(__file__))
    module_path = os.path.join(script_dir, f'{module_name}.py')
    
    if not os.path.exists(module_path):
        raise FileNotFoundError(f"Module {module_name} not found at {module_path}")
    
    spec = importlib.util.spec_from_file_location(module_name, module_path)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    
    return module

def main():
    try:
        # Read input from stdin (more reliable for JSON)
        input_json = sys.stdin.read()
        
        if not input_json:
            print(json.dumps({'error': 'No input provided'}))
            sys.exit(1)
        
        config = json.loads(input_json)
        
        module_name = config.get('module')
        function_name = config.get('function')
        args = config.get('args', {})
        
        if not module_name or not function_name:
            print(json.dumps({'error': 'Module and function name required'}))
            sys.exit(1)
        
        # Load module
        module = load_module(module_name)
        
        # Get function
        if not hasattr(module, function_name):
            print(json.dumps({'error': f'Function {function_name} not found in {module_name}'}))
            sys.exit(1)
        
        func = getattr(module, function_name)
        
        # Call function
        result = func(args)
        
        # Return result as JSON
        print(json.dumps({'data': result}))
        
    except Exception as e:
        error_msg = str(e)
        print(json.dumps({'error': error_msg}))
        sys.exit(1)

if __name__ == '__main__':
    main()

