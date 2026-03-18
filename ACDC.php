<?PHP

$email = 'testInSeller5@paypal.com';
$env ='sandbox';
if($env='sandbox'){
	$url = 'https://api-m.sandbox.paypal.com';
	//$clientId = 'AQedwtFiylPhH7X7Ai2-8IuVwnILeWy_VGIG78CZKygoTusN5JUd0ER0BaIKnisNe_-Z-FgyoPCE8tYI';
	//$secret = 'EKUo1CcvYruREf3VZQGj3Q4uzbyqbtNCz0T3UfuAnThV7xUXiu6G-5lHT4k6qvsi3eNR2trRK34leNeG';
	$clientId = 'AZKhxEQXmqa55rEt7Oa-sYX57JBVwMIHXf0Mo5-9HIqH33IK8QlbZRmafaTB45htQh4iEO_yTFXCySz_';
	$secret = 'EJWU_h3jhQf4_ITipl1U7qbv5bRcRKK5x7QpHpT7_49VI0_BenOtdkjY5NRapo8D7g_PtZWqfsiBA5b7';

	// 将clientid和secret组合并进行Base64编码
	$authString = base64_encode("$clientId:$secret");
	//echo $authString;
	// 生成完整的Basic Auth头部
	//$basicAuthHeader = "Authorization: Basic $authString";

	// 输出结果
	//echo "生成的Basic Auth头部信息:\n";
	//echo $basicAuthHeader . "\n";
	$jsonData = json_encode([
    "iss" => $clientId,
    "email" => $email
	]);
	$assertion = 'eyJhbGciOiJub25lIn0=.'. base64_encode($jsonData).'.';
	echo "原始 JSON: " . $jsonData . "\n";
	echo "Base64 编码: " . $assertion . "\n";
}
else
{
	$url = 'https://api-m.paypal.com';
	$clientId = 'ARrXBXtAs6o0rEI8eE2XTtIpHjJ0NJA11mJgWTqo0dKLPwnpcUbcvcB9d82BQuG4z_tXx9TLPeApt-l5';
	$secret = 'EBuiG9X1wk0vf-P1rmAQY-WLIdnFTnwkN9FCoYVTy0Sa5IIWSwsyg2MZLJfnQ2_f2NPWoG_MzUwvLjCs';

}

/*$email = 'testinseller4@163.com';

	$url = 'https://api-m.paypal.com';
	$clientId = 'AWs8RlbWkvuJ1wctcg1XxhNpIOgAWfD5hXNPPpVvY0tCj_cm_dNwVrsPLkEqNxo99tLR2pLA0dgpABtO';
	$secret = 'EL6KhZx7jKMlQ14AW4Ed0XZCJRwL2yzNsYOZ0vbwIOimubr7YPArUm_rp2G_AXyZCdt1jciYuD8hB9Qk';
	
	$authString = base64_encode("$clientId:$secret");
	
	$jsonData = json_encode([
    "iss" => $clientId,
    "email" => $email
	]);
	$assertion = 'eyJhbGciOiJub25lIn0=.'. base64_encode($jsonData).'.';
	echo "原始 JSON: " . $jsonData . "\n";
	echo "Base64 编码: " . $assertion . "\n";
*/

$curl = curl_init();

curl_setopt_array($curl, array(
  CURLOPT_URL => $url."/v1/oauth2/token",
  CURLOPT_RETURNTRANSFER => true,
  CURLOPT_ENCODING => "",
  CURLOPT_MAXREDIRS => 20,
  CURLOPT_TIMEOUT => 3000,
  //CURLOPT_HTTP_VERSION => CURL_HTTP_VERSION_1_1,
  CURLOPT_CUSTOMREQUEST => "POST",
  CURLOPT_POSTFIELDS => "grant_type=client_credentials&undefined=",
  CURLOPT_HTTPHEADER => array(
    "Accept: application/json",
    "Authorization: Basic ". $authString
  ),
));

$response = curl_exec($curl);
//echo $response;
$err = curl_error($curl);

curl_close($curl);

if ($err) {
  echo "cURL Error #:" . $err;
} else {
  // echo $response;
  $access_token = json_decode($response)->access_token;
  //echo "accesstoken:" .$access_token;
}

// $arr = array(
	// "Accept" => "application/json",
    // "Accept-Language" => "en_US",
    // "Authorization" => "Bearer A21AAFlA_25oX1s9nyyeS68PZkOnSdA8vKDw23LPr2k9aDIDgG_f-vl-jY-ud3V81KQ-SEPp8Hyyl7I0AXbUv3nmBSK95YT3w",
// );
// var_dump($arr);

$headerArray = array("Content-type:application/json;","Accept:application/json","Accept-Language:en_US","Authorization:Bearer ".$access_token);



$gr = curl_init();

curl_setopt_array($gr, array(
  CURLOPT_URL => $url."/v1/identity/generate-token",
  CURLOPT_RETURNTRANSFER => true,
  CURLOPT_ENCODING => "",
  CURLOPT_MAXREDIRS => 20,
  CURLOPT_TIMEOUT => 3000,
  CURLOPT_HTTP_VERSION => CURL_HTTP_VERSION_2TLS,
  CURLOPT_CUSTOMREQUEST => "POST",
  CURLOPT_POSTFIELDS => "",
  CURLOPT_HTTPHEADER => $headerArray,
));

$res = curl_exec($gr);
$err = curl_error($gr);

curl_close($gr);

if ($err) {
  echo "cURL Error #:" . $err;
} else {
  //echo $res;
  $client_token = json_decode($res)->client_token;
  //echo "cilentitoken:".$client_token;
}

$orderRequest = '{
      "intent": "CAPTURE",
      "purchase_units": [{
        "reference_id": "d9f80740-38f0-11e8-b467-0ed5f89f718b",
        "amount": {
          "currency_code": "USD",
          "value": "0.5"
        }
      }],
      "payment_source": {
        "card": {
          "name": "Firstname Lastname",
          "billing_address": {
            "address_line_1": "123 Main St.",
            "address_line_2": "Unit B",
            "admin_area_2": "Anytown",
            "admin_area_1": "CA",
            "postal_code": "12345",
            "country_code": "US"
          },
		  "stored_credential": {
                "payment_initiator": "CUSTOMER",
                "payment_type": "UNSCHEDULED",
                "usage": "FIRST"
            },
          "attributes": {
            "vault": {
              "store_in_vault": "ON_SUCCESS"
            },
			"verification": {
                "method": "SCA_ALWAYS"
              }
          }
        }
      }
    }';
$cl = curl_init();

curl_setopt_array($cl, array(
  CURLOPT_URL => $url."/v2/checkout/orders",
  CURLOPT_RETURNTRANSFER => true,
  CURLOPT_ENCODING => "",
  CURLOPT_MAXREDIRS => 20,
  CURLOPT_TIMEOUT => 3000,
  CURLOPT_HTTP_VERSION => CURL_HTTP_VERSION_1_1,
  CURLOPT_CUSTOMREQUEST => "POST",
  CURLOPT_POSTFIELDS => $orderRequest,
  CURLOPT_HTTPHEADER => array(
    "Authorization: Bearer ".$access_token,
    "Content-Type: application/json",
	"PayPal-Auth-Assertion:".$assertion
	

  ),
));

$orderResponse = curl_exec($cl);
//$orderRes = json_decode($orderResponse,true);

$err = curl_error($cl);

curl_close($cl);

if ($err) {
  echo "cURL Error #:" . $err;
} else {
  
  $orderid = json_decode($orderResponse)->id;
  echo $orderid; 
}
?>
<html>
    <head>
      <meta charset="utf-8"/>
	  <meta name="viewport" content="width=device-width, initial-scale=1"> <!-- Optimal rendering on mobile devices. -->
	  <meta http-equiv="X-UA-Compatible" content="IE=edge" /> <!-- Optimal Internet Explorer compatibility -->
	  <script src="http://code.jquery.com/jquery-1.11.1.min.js"></script>
	  <link rel="stylesheet" type="text/css" href="cardfields.css"/>
	
	<script src="https://www.paypal.com/sdk/js?client-id=<?PHP echo $clientId; ?>&currency=USD&intent=authorize&vault=true&disable-funding=bancontact,eps,giropay,ideal,mybank,p24,sofort,blik&components=buttons,funding-eligibility,card-fields,messages" data-client-token="<?PHP echo $client_token; ?>" partner-attribution-id="UCC_test">
	</script>
    </head>
	
          <body>
              <div id="checkout-form">
               <div id="card-name-field-container"></div>
               <div id="card-number-field-container"></div>
               <div id="card-expiry-field-container"></div>
               <div id="card-cvv-field-container"></div>
               <button id="multi-card-field-button" type="button">Pay now with Card Fields</button>
              </div>
			  
			  <div id="result-createorder">
                <p> Response body</p>
                <pre id="vaultid"></pre>
				<pre id="last_digits"></pre>
				<pre id="expiry"></pre>
            </div>
			
			<div id="paypal-button-container"></div>
			  
          </body>
            
            <script>
             // Custom styles object (optional)
              const styleObject = {
                  input: {
                      "font-size": "16 px",
                      "font-family": "monospace",
                      "font-weight": "lighter",
                      color: "blue",
                  },
                  ".invalid": {
                  color: "purple",
                  },
                  ":hover": {
                      color: "orange",
                  },
                  ".purple": {
                      color: "purple",
                  },
              };
              // Create the card fields component and define callbacks
              const cardField = paypal.CardFields({
                  style: styleObject,
                  createOrder: function (data, actions) {
				  
				
						return '<?php echo $orderid?>';
					               <!-- return fetch("/api/paypal/order/create/", { -->
                      <!-- method: "post", -->
                      <!-- }) -->
                      <!-- .then((res) => { -->
                          <!-- return res.json(); -->
                      <!-- }) -->
                      <!-- .then((orderData) => { -->
                          <!-- return orderData.id; -->
                      <!-- }); -->
                  },
				  <!-- onError:function(err){ -->
					<!-- console.log("test1"); -->
					<!-- alert(err); -->
				  <!-- }, -->
				  
                  onApprove: function (data, actions) {
				  console.log(data);
                      const {
						  liabilityShift,
						  orderID
						} = data;
						if (liabilityShift) {
						console.log(liabilityShift)
						  /* Handle liability shift. More information in 3D Secure response parameters */
						}
					  console.log(data);
					  <!-- var posturl = 'https://api-m.sandbox.paypal.com/v2/checkout/orders/'+payload.orderId+'/capture'; -->
						<!-- var accesstoken = 'Bearer '+'<?php echo $access_token?>'; -->
						<!-- console.log(accesstoken); -->
						<!-- var settings = { -->
						<!-- "async": true, -->
						<!-- "crossDomain": true, -->
						<!-- "url": posturl, -->
						<!-- "method": "POST", -->
						<!-- "headers": { -->
							<!-- "Content-Type": "application/json", -->
							<!-- "PayPal-Partner-Attribution-Id": "UCC_test", -->
							<!-- "Authorization":accesstoken -->
							<!-- }, -->
						<!-- "processData": false, -->
						<!-- "data": "" -->
					<!-- } -->

					<!-- $.ajax(settings).done(function (response) { -->
					<!-- console.log(response); -->
					<!-- }); -->
					var accesstoken = 'Bearer '+'<?php echo $access_token; ?>';
					var authassertion = '<?PHP echo $assertion; ?>';
                      return fetch('<?php echo $url?>'+'/v2/checkout/orders/'+orderID+'/capture/', {
                      method: "post",
					  headers: {
							'Content-Type': 'application/json',
							'PayPal-Partner-Attribution-Id': 'UCC_test',
							'Authorization':accesstoken,
							'PayPal-Auth-Assertion':authassertion
							
							}
					  
                      })
                      .then((res) => {
                          return res.json();
                      })
                      .then((orderData) => {
					  console.log(orderData);
					  console.log(orderData.payment_source.card.attributes.vault.id);
					  document.getElementById("vaultid").innerHTML = orderData.payment_source.card.attributes.vault.id;
					  document.getElementById("last_digits").innerHTML = orderData.payment_source.card.last_digits;
					  document.getElementById("expiry").innerHTML = orderData.payment_source.card.expiry;
                          // Redirect to success page
                      });
                  },
                  inputEvents: {
                      onChange: function (data) {
                          // Handle a change event in any of the fields
                      },
                      onFocus: function(data) {
                          // Handle a focus event in any of the fields
                      },
                      onBlur: function(data) {
                          // Handle a blur event in any of the fields
                      },
                      onInputSubmitRequest: function(data) {
                          // Handle an attempt to submit the entire card form
                          // while focusing any of the fields
                      }
                  },
              });
              // Define the container for each field and the submit button
              const cardNameContainer = document.getElementById("card-name-field-container"); // Optional field
              const cardNumberContainer = document.getElementById("card-number-field-container");
              const cardCvvContainer = document.getElementById("card-cvv-field-container");
              const cardExpiryContainer = document.getElementById("card-expiry-field-container");
              const multiCardFieldButton = document.getElementById("multi-card-field-button");
			  console.log(cardField.isEligible())
              // Render each field after checking for eligibility
              if (cardField.isEligible()) {
			    
                  const nameField = cardField.NameField();
                  nameField.render(cardNameContainer);
                  const numberField = cardField.NumberField();
                  numberField.render(cardNumberContainer);
                  const cvvField = cardField.CVVField();
                  cvvField.render(cardCvvContainer);
                  const expiryField = cardField.ExpiryField();
                  expiryField.render(cardExpiryContainer);
                  // Add click listener to the submit button and call the submit function on the CardField component
                  multiCardFieldButton.addEventListener("click", () => {
                      cardField
                      .submit()
                      .then(() => {
					  
						
                          // Handle a successful payment
                      })
                      .catch((err) => {
					  
					  console.log(err)
					  alert(err)
					  //alert("credit card not suppport")
                          // Handle an unsuccessful payment
                      });
                  });
              }
			  
			  paypal.Buttons({
	
	fundingSource: paypal.FUNDING.CARD,
	expandCardForm: true,
	
	
	
		<!-- style: { -->
			<!-- shape: "rect", -->
		  <!-- layout: "vertical", -->
		  <!-- color: "gold", -->
		  <!-- label: "paypal", -->
		<!-- tagline:  'false' -->
		<!-- }, -->
		
		<!-- enableStandardCardFields: false, -->

		
		onClick: function(e) {
				console.log(e.fundingSource);
				fund = e.fundingSource;
				console.log(fund);
				
				
			},
		
		createOrder: function(data, actions) {
		return actions.order.create({
		  // Set up the transaction
				  
			  "intent": "CAPTURE",
			  "purchase_units": [{
				"reference_id": "d9f80740-38f0-11e8-b467-0ed5f89f718b",
				"amount": {
				  "currency_code": "USD",
				  "value": "100.00"
				}
			  }],
			  "payment_source": {
				"card": {
				  "name": "Firstname Lastname",
				  "billing_address": {
					"address_line_1": "123 Main St.",
					"address_line_2": "Unit B",
					"admin_area_2": "Anytown",
					"admin_area_1": "CA",
					"postal_code": "12345",
					"country_code": "US"
				  },
				  "stored_credential": {
						"payment_initiator": "CUSTOMER",
						"payment_type": "UNSCHEDULED",
						"usage": "FIRST"
					},
				  "attributes": {
					"vault": {
					  "store_in_vault": "ON_SUCCESS"
					}
				  }
				}
			  }
			
		 });
		},
		onCancel:function(){
			alert('cancel')
		},
		<!-- onError: function (err) { -->
		<!-- // For example, redirect to a specific error page -->
		<!-- alert('Error ' + err); -->
		<!-- }, -->
		
		<!-- onShippingChange: function(data, actions) { -->
		<!-- // Reject non-US addresses -->
			<!-- if (data.shipping_address.country_code !== 'US') { -->
			  <!-- return actions.reject(); -->
			<!-- } -->
		<!-- }, -->
		onApprove: function(data, actions) {
		console.log(data)
		  // Capture the funds from the transaction
		  return actions.order.capture().then(function(details) {
			// Show a success message to your buyer
			alert('Transaction completed by ' + details.payer.name.given_name);
			console.log(details);
		  });
		}
	
  }).render('#paypal-button-container');
			  
            </script>
      </html>
