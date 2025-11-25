"""
Eco-Action Recommendation System
Provides personalized recommendations based on user consumption data
"""
import numpy as np

# Predefined eco-actions with CO2 savings estimates
ECO_ACTIONS = [
    {
        'id': 'led_bulbs',
        'title': 'Switch to LED Bulbs',
        'description': 'Replace incandescent bulbs with LED bulbs',
        'co2_savings_per_month': 15.0,  # kg CO2
        'difficulty': 'easy',
        'category': 'lighting'
    },
    {
        'id': 'unplug_devices',
        'title': 'Unplug Unused Devices',
        'description': 'Unplug electronics when not in use to reduce phantom load',
        'co2_savings_per_month': 8.0,
        'difficulty': 'easy',
        'category': 'energy_efficiency'
    },
    {
        'id': 'ac_temperature',
        'title': 'Adjust AC Temperature',
        'description': 'Set AC to 24-26°C instead of lower temperatures',
        'co2_savings_per_month': 25.0,
        'difficulty': 'easy',
        'category': 'cooling'
    },
    {
        'id': 'energy_star_appliances',
        'title': 'Use Energy Star Appliances',
        'description': 'Replace old appliances with Energy Star rated ones',
        'co2_savings_per_month': 30.0,
        'difficulty': 'medium',
        'category': 'appliances'
    },
    {
        'id': 'solar_panels',
        'title': 'Install Solar Panels',
        'description': 'Generate renewable energy at home',
        'co2_savings_per_month': 100.0,
        'difficulty': 'hard',
        'category': 'renewable_energy'
    },
    {
        'id': 'reduce_ac_usage',
        'title': 'Reduce AC Usage',
        'description': 'Use fans and natural ventilation when possible',
        'co2_savings_per_month': 20.0,
        'difficulty': 'medium',
        'category': 'cooling'
    },
    {
        'id': 'smart_thermostat',
        'title': 'Install Smart Thermostat',
        'description': 'Automatically optimize heating and cooling',
        'co2_savings_per_month': 18.0,
        'difficulty': 'medium',
        'category': 'automation'
    },
    {
        'id': 'wash_cold_water',
        'title': 'Wash Clothes in Cold Water',
        'description': 'Use cold water for laundry to save energy',
        'co2_savings_per_month': 12.0,
        'difficulty': 'easy',
        'category': 'appliances'
    },
    {
        'id': 'insulation',
        'title': 'Improve Home Insulation',
        'description': 'Better insulation reduces heating/cooling needs',
        'co2_savings_per_month': 35.0,
        'difficulty': 'hard',
        'category': 'home_improvement'
    },
    {
        'id': 'time_of_use',
        'title': 'Use Off-Peak Hours',
        'description': 'Run high-energy appliances during off-peak hours',
        'co2_savings_per_month': 10.0,
        'difficulty': 'easy',
        'category': 'energy_efficiency'
    }
]

def get_recommendations(input_dict):
    """
    Get personalized eco-action recommendations based on user data
    
    Args:
        input_dict: Dictionary with the following keys:
            - ElectricityBill (float): Monthly electricity bill
            - UnitsConsumed (float, optional): Units consumed
            - CarbonFootprint (float, optional): Current carbon footprint
            - AirConditioner (float, optional): AC usage/rating
            - Fan (int, optional): Number of fans
            - Refrigerator (float, optional): Refrigerator rating
            - Television (float, optional): TV usage
            - City (str, optional): City name
    
    Returns:
        list: Top 3-5 recommended actions sorted by potential CO2 savings
    """
    try:
        electricity_bill = float(input_dict.get('ElectricityBill', 0))
        carbon_footprint = float(input_dict.get('CarbonFootprint', 0))
        ac_usage = float(input_dict.get('AirConditioner', 0))
        fan_count = int(input_dict.get('Fan', 0))
        refrigerator = float(input_dict.get('Refrigerator', 0))
        tv_usage = float(input_dict.get('Television', 0))
        city = input_dict.get('City', '').lower()
        
        # Calculate consumption level
        if electricity_bill > 0:
            if electricity_bill > 5000:
                consumption_level = 'high'
            elif electricity_bill > 3000:
                consumption_level = 'medium'
            else:
                consumption_level = 'low'
        else:
            consumption_level = 'medium'
        
        # Score and rank recommendations
        scored_actions = []
        
        for action in ECO_ACTIONS:
            score = action['co2_savings_per_month']
            
            # Boost score based on user profile
            if consumption_level == 'high':
                # High consumers benefit more from all actions
                score *= 1.2
            
            # Context-specific boosts
            if ac_usage > 0 and action['category'] == 'cooling':
                score *= 1.3
            
            if fan_count > 10 and action['id'] == 'led_bulbs':
                score *= 1.1
            
            if refrigerator > 0 and action['category'] == 'appliances':
                score *= 1.15
            
            # Adjust for difficulty (easier actions get slight boost for adoption)
            if action['difficulty'] == 'easy':
                score *= 1.1
            elif action['difficulty'] == 'hard':
                score *= 0.9
            
            # Hot climate cities benefit more from cooling actions
            hot_cities = ['mumbai', 'hyderabad', 'chennai', 'ahmedabad', 'delhi', 'new delhi']
            if city in hot_cities and action['category'] == 'cooling':
                score *= 1.2
            
            scored_actions.append({
                **action,
                'priority_score': score,
                'estimated_monthly_savings_kg_co2': action['co2_savings_per_month']
            })
        
        # Sort by priority score (descending)
        scored_actions.sort(key=lambda x: x['priority_score'], reverse=True)
        
        # Return top 3-5 recommendations
        top_recommendations = scored_actions[:5]
        
        # Format output
        result = []
        for i, rec in enumerate(top_recommendations, 1):
            result.append({
                'rank': i,
                'title': rec['title'],
                'description': rec['description'],
                'estimated_savings_kg_co2': round(rec['estimated_monthly_savings_kg_co2'], 2),
                'difficulty': rec['difficulty'],
                'category': rec['category'],
                'priority_score': round(rec['priority_score'], 2)
            })
        
        return result
        
    except Exception as e:
        raise Exception(f"Recommendation error: {str(e)}")

if __name__ == '__main__':
    # Test the function
    test_input = {
        'ElectricityBill': 4000.0,
        'CarbonFootprint': 340.0,
        'AirConditioner': 2.0,
        'Fan': 10,
        'City': 'Mumbai'
    }
    
    try:
        recommendations = get_recommendations(test_input)
        print("Top Recommendations:")
        for rec in recommendations:
            print(f"\n{rec['rank']}. {rec['title']}")
            print(f"   Savings: {rec['estimated_savings_kg_co2']} kg CO2/month")
            print(f"   Difficulty: {rec['difficulty']}")
    except Exception as e:
        print(f"Error: {e}")

